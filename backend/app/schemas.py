from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: EmailStr

    class Config:
        from_attributes = True


class RecipeCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    ingredients: str = ""
    instructions: str = ""
    cook_time: int = Field(default=25, ge=0)
    category: str = "latest"
    image_url: str = ""


class RecipeUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    ingredients: str | None = None
    instructions: str | None = None
    cook_time: int | None = Field(default=None, ge=0)
    category: str | None = None


class RecipeOut(BaseModel):
    id: int
    title: str
    ingredients: str
    instructions: str
    image_url: str
    cook_time: int
    category: str
    user_id: int | None = None
    username: str | None = None

    class Config:
        from_attributes = True
