import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import (
    Depends,
    FastAPI,
    File,
    Form,
    HTTPException,
    Response,
    UploadFile,
    status,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlmodel import Session, select

from .database import create_db_and_tables, engine
from .models import Recipe, User
from .schemas import (
    RecipeCreate,
    RecipeOut,
    RecipeUpdate,
    UserCreate,
    UserLogin,
    UserOut,
)
from .security import (
    COOKIE_NAME,
    create_access_token,
    get_current_user,
    get_session,
    hash_password,
    verify_password,
)
from .seed import seed_all

UPLOAD_DIR = Path(__file__).parent.parent / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@asynccontextmanager
async def lifespan(_: FastAPI):
    create_db_and_tables()
    seed_all()
    yield


app = FastAPI(title="Food Ninja API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- Auth routes ----------------

@app.post("/api/register", response_model=UserOut)
def register(data: UserCreate, session: Session = Depends(get_session)):
    existing = session.exec(
        select(User).where(
            (User.username == data.username) | (User.email == data.email)
        )
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already registered",
        )
    user = User(
        username=data.username,
        email=data.email,
        hashed_password=hash_password(data.password),
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


@app.post("/api/login")
def login(data: UserLogin, response: Response, session: Session = Depends(get_session)):
    user = session.exec(
        select(User).where(User.username == data.username)
    ).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )
    token = create_access_token(user.id, user.username)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=60 * 60 * 24,
    )
    return {"message": "Logged in", "user": UserOut.model_validate(user)}


@app.post("/api/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME)
    return {"message": "Logged out"}


@app.get("/api/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@app.delete("/api/account", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(
    response: Response,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    recipes = session.exec(select(Recipe).where(Recipe.user_id == current_user.id)).all()
    for recipe in recipes:
        _remove_upload(recipe.image_url)
        session.delete(recipe)
    session.delete(current_user)
    session.commit()
    response.delete_cookie(COOKIE_NAME)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------- Recipe routes ----------------

@app.get("/api/recipes", response_model=list[RecipeOut])
def list_recipes(session: Session = Depends(get_session)):
    recipes = session.exec(select(Recipe).order_by(Recipe.id)).all()
    return _with_username(recipes, session)


@app.get("/api/recipes/{recipe_id}", response_model=RecipeOut)
def get_recipe(recipe_id: int, session: Session = Depends(get_session)):
    recipe = session.get(Recipe, recipe_id)
    if not recipe:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found"
        )
    return _with_username([recipe], session)[0]


@app.post("/api/recipes", response_model=RecipeOut, status_code=status.HTTP_201_CREATED)
def create_recipe(
    title: str = Form(...),
    ingredients: str = Form(""),
    instructions: str = Form(""),
    cook_time: int = Form(25),
    category: str = Form("latest"),
    image: UploadFile = File(None),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    image_url = ""
    if image and image.filename:
        image_url = _save_upload(image)

    recipe = Recipe(
        title=title,
        ingredients=ingredients,
        instructions=instructions,
        cook_time=cook_time,
        category=category,
        image_url=image_url,
        user_id=current_user.id,
    )
    session.add(recipe)
    session.commit()
    session.refresh(recipe)
    return _with_username([recipe], session)[0]


@app.put("/api/recipes/{recipe_id}", response_model=RecipeOut)
def update_recipe(
    recipe_id: int,
    data: RecipeUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    recipe = session.get(Recipe, recipe_id)
    if not recipe:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found"
        )
    if recipe.user_id and recipe.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only edit your own recipes",
        )
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(recipe, field, value)
    session.add(recipe)
    session.commit()
    session.refresh(recipe)
    return _with_username([recipe], session)[0]


@app.delete("/api/recipes/{recipe_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_recipe(
    recipe_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    recipe = session.get(Recipe, recipe_id)
    if not recipe:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found"
        )
    if recipe.user_id and recipe.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own recipes",
        )
    session.delete(recipe)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _save_upload(image: UploadFile) -> str:
    ext = Path(image.filename or "").suffix or ".jpg"
    safe_name = f"recipe_{int(time.time() * 1000)}{ext}"
    dest = UPLOAD_DIR / safe_name
    with dest.open("wb") as f:
        f.write(image.file.read())
    return f"/uploads/{dest.name}"


def _remove_upload(image_url: str):
    if not image_url:
        return
    name = Path(image_url).name
    if not name.startswith("recipe_"):
        return
    path = UPLOAD_DIR / name
    if path.exists():
        path.unlink()


def _with_username(recipes: list[Recipe], session: Session) -> list[dict]:
    user_ids = {r.user_id for r in recipes if r.user_id is not None}
    usernames = {}
    if user_ids:
        users = session.exec(select(User).where(User.id.in_(user_ids))).all()
        usernames = {u.id: u.username for u in users}
    result = []
    for recipe in recipes:
        data = recipe.model_dump()
        data["username"] = usernames.get(recipe.user_id)
        result.append(data)
    return result


app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.get("/uploads/{filename}")
def get_upload(filename: str):
    path = UPLOAD_DIR / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(path)
