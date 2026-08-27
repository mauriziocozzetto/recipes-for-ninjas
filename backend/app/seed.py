import shutil
from pathlib import Path

from sqlmodel import Session, select

from .database import create_db_and_tables, engine
from .models import Recipe, User
from .security import hash_password

SEED_DIR = Path(__file__).parent / "seed_images"
UPLOAD_DIR = Path(__file__).parent.parent / "uploads"

SEED_RECIPES = [
    {
        "title": "5 Bean Chili Stew",
        "ingredients": "1 onion, chopped\n2 garlic cloves, minced\n1 can kidney beans\n1 can black beans\n1 can pinto beans\n1 can cannellini beans\n1 can butter beans\n2 cans diced tomatoes\n2 tbsp chili powder\n1 tsp cumin\nSalt and pepper",
        "instructions": "1. Sauté onion and garlic in a large pot until soft.\n2. Add beans, tomatoes, chili powder and cumin.\n3. Simmer for 25 minutes, stirring occasionally.\n4. Season with salt and pepper and serve hot.",
        "user": "mario",
        "cook_time": 25,
        "category": "latest",
        "image": "stew.jpg",
    },
    {
        "title": "Veg Noodles",
        "ingredients": "200g noodles\n1 carrot, julienned\n1 bell pepper, sliced\n1 cup broccoli florets\n3 tbsp soy sauce\n1 tbsp sesame oil\n1 tsp grated ginger\n1 garlic clove, minced",
        "instructions": "1. Cook the noodles according to the package and drain.\n2. Stir-fry the vegetables in sesame oil with garlic and ginger.\n3. Add the noodles and soy sauce and toss for 2-3 minutes.\n4. Serve warm.",
        "user": "mario",
        "cook_time": 25,
        "category": "latest",
        "image": "noodles.jpg",
    },
    {
        "title": "Tofu Curry",
        "ingredients": "300g tofu, cubed\n1 can coconut milk\n2 tbsp red curry paste\n1 onion, sliced\n2 cups mixed vegetables\n1 tbsp oil\nFresh basil",
        "instructions": "1. Pan-fry the tofu until golden and set aside.\n2. Sauté the onion, then stir in the curry paste.\n3. Pour in the coconut milk, add the vegetables and simmer.\n4. Return the tofu and cook for 10 more minutes. Top with basil.",
        "user": "mario",
        "cook_time": 25,
        "category": "latest",
        "image": "curry.jpg",
    },
    {
        "title": "5 Bean Chili Stew with Feta Cheese",
        "ingredients": "All the ingredients of the 5 Bean Chili Stew\n100g feta cheese, crumbled\nFresh parsley",
        "instructions": "1. Prepare the 5 Bean Chili Stew as usual.\n2. Serve in bowls topped with crumbled feta cheese and parsley.",
        "user": "mario",
        "cook_time": 30,
        "category": "popular",
        "image": "stew.jpg",
    },
    {
        "title": "Spicy Sesame Noodles",
        "ingredients": "200g noodles\n2 tbsp sesame paste\n1 tbsp chili oil\n2 tbsp soy sauce\n1 tsp sugar\n1 cucumber, sliced\n1 tbsp sesame seeds",
        "instructions": "1. Cook the noodles and rinse them in cold water.\n2. Whisk together sesame paste, chili oil, soy sauce and sugar.\n3. Toss the noodles in the sauce.\n4. Top with cucumber slices and sesame seeds.",
        "user": "mario",
        "cook_time": 20,
        "category": "popular",
        "image": "noodles.jpg",
    },
    {
        "title": "Coconut Tofu Curry Bowl",
        "ingredients": "300g tofu\n1 can coconut milk\n1 cup jasmine rice\n2 tbsp green curry paste\n1 lime\nFresh herbs",
        "instructions": "1. Cook the jasmine rice.\n2. Fry the tofu, then add the curry paste.\n3. Add the coconut milk and simmer gently.\n4. Serve over rice with a squeeze of lime and fresh herbs.",
        "user": "mario",
        "cook_time": 35,
        "category": "popular",
        "image": "curry.jpg",
    },
    {
        "title": "Ninja Ramen",
        "ingredients": "2 packs ramen noodles\n4 cups vegetable broth\n2 soft-boiled eggs\n4 scallions, sliced\n1 sheet nori\n1 tbsp miso paste\n1 tbsp soy sauce",
        "instructions": "1. Simmer the broth with miso paste and soy sauce.\n2. Cook the ramen noodles.\n3. Divide the noodles into bowls and pour the broth over them.\n4. Top with halved eggs, scallions and nori.",
        "user": "sakura",
        "cook_time": 40,
        "category": "latest",
        "image_url": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=260&fit=crop",
    },
    {
        "title": "Tofu Taco Fiesta",
        "ingredients": "300g tofu, crumbled\n6 small tortillas\n1 avocado\n1 lime\n1 cup salsa\n1 tsp cumin\n1 tsp smoked paprika\n1/2 cup crema",
        "instructions": "1. Season the crumbled tofu with cumin and paprika and pan-fry it.\n2. Warm the tortillas.\n3. Fill the tortillas with tofu, avocado, salsa and crema.\n4. Squeeze lime juice over the top.",
        "user": "diego",
        "cook_time": 20,
        "category": "popular",
        "image_url": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=260&fit=crop",
    },
    {
        "title": "Green Goddess Bowl",
        "ingredients": "2 cups spinach\n1 cup chickpeas, cooked\n1 cup quinoa, cooked\n1 avocado\n1/2 cup tahini dressing\nSeeds for garnish",
        "instructions": "1. Layer the spinach, quinoa and chickpeas in a bowl.\n2. Top with sliced avocado.\n3. Drizzle with the tahini dressing.\n4. Garnish with seeds.",
        "user": "sakura",
        "cook_time": 15,
        "category": "latest",
        "image_url": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=260&fit=crop",
    },
    {
        "title": "La Mia Ricetta Ninja",
        "ingredients": "2 cups sushi rice\n4 sheets nori\n1 cucumber, sliced\n1 avocado, sliced\n200g smoked tofu\nSoy sauce for dipping",
        "instructions": "1. Cook the sushi rice and season it with rice vinegar.\n2. Lay a nori sheet on a bamboo mat and spread the rice.\n3. Add cucumber, avocado and tofu in a line.\n4. Roll tightly, slice and serve with soy sauce.",
        "user": "ninja",
        "cook_time": 30,
        "category": "latest",
        "image_url": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=260&fit=crop",
    },
]

SEED_USERS = [
    {
        "username": "ninja",
        "email": "ninja@example.com",
        "password": "ninja123",
    },
    {
        "username": "mario",
        "email": "mario@example.com",
        "password": "mario123",
    },
    {
        "username": "sakura",
        "email": "sakura@example.com",
        "password": "sakura123",
    },
    {
        "username": "diego",
        "email": "diego@example.com",
        "password": "diego123",
    },
]


def _copy_seed_images():
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    for recipe in SEED_RECIPES:
        image = recipe.get("image")
        if not image:
            continue
        src = SEED_DIR / image
        dest = UPLOAD_DIR / image
        if src.exists() and not dest.exists():
            shutil.copyfile(src, dest)


def seed_recipes():
    _copy_seed_images()
    with Session(engine) as session:
        existing = session.exec(select(Recipe)).first()
        if existing:
            return

        users = {user.username: user.id for user in session.exec(select(User)).all()}

        for recipe in SEED_RECIPES:
            item = dict(recipe)
            image = item.pop("image", None)
            if image:
                item["image_url"] = f"/uploads/{image}"
            item["user_id"] = users.get(item.pop("user"))
            session.add(Recipe(**item))
        session.commit()


def seed_users():
    with Session(engine) as session:
        for data in SEED_USERS:
            existing = session.exec(
                select(User).where(User.username == data["username"])
            ).first()
            if existing:
                continue
            session.add(
                User(
                    username=data["username"],
                    email=data["email"],
                    hashed_password=hash_password(data["password"]),
                )
            )
        session.commit()


def seed_all():
    create_db_and_tables()
    seed_users()
    seed_recipes()


def main():
    seed_all()
    print("Database seeded: %d recipes, %d users." % (len(SEED_RECIPES), len(SEED_USERS)))
    print("Demo users: ninja/ninja123, mario/mario123, sakura/sakura123, diego/diego123")


if __name__ == "__main__":
    main()