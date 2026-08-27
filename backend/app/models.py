from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str


class Recipe(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str = Field(index=True)
    ingredients: str = ""
    instructions: str = ""
    image_url: str = ""
    cook_time: int = 25
    category: str = "latest"
    user_id: int | None = Field(default=None, foreign_key="user.id")
