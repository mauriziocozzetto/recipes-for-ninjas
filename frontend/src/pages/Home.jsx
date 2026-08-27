import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import RecipeCard from '../components/RecipeCard';

export default function Home() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.recipes()
      .then(setRecipes)
      .catch((e) => setError(e.message));
  }, [user]);

  const visible = user ? recipes.filter((r) => r.user_id === user.id) : recipes;
  const latest = visible.filter((r) => r.category === 'latest');
  const popular = visible.filter((r) => r.category === 'popular');
  const others = visible.filter((r) => r.category !== 'latest' && r.category !== 'popular');
  const displayed = visible.length;

  return (
    <div>
      <header className="mt-4">
        <h2 className="text-gray-700 text-6xl font-semibold leading-none tracking-wider">Recipes</h2>
        <h3 className="text-2xl font-semibold tracking-wider">For Ninjas</h3>
      </header>

      {error && (
        <div className="mt-6 bg-primary bg-opacity-10 text-primary p-4 rounded">
          {error}
        </div>
      )}

      {displayed === 0 ? (
        <div className="mt-10 bg-white rounded shadow-md p-10 text-center">
          <h4 className="text-2xl font-bold text-gray-700 tracking-wider">
            Non ci sono ancora ricette
          </h4>
          <p className="mt-2 text-gray-500">
            {user
              ? 'Quando aggiungerai la tua prima ricetta (Latest o Most Popular), la troverai qui.'
              : 'Torna presto: le prime ricette arriveranno a breve.'}
          </p>
          {user && (
            <Link to="/add" className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500 mt-6 inline-block">
              Add recipe
            </Link>
          )}
        </div>
      ) : (
        <div>
          <h4 className="font-bold pb-2 mt-12 border-b border-gray-200">Latest Recipes</h4>
          <div className="mt-8 grid lg:grid-cols-3 gap-10">
            {latest.map((r) => <RecipeCard key={r.id} recipe={r} />)}
            {others.map((r) => <RecipeCard key={r.id} recipe={r} />)}
            {latest.length === 0 && others.length === 0 && (
              <p className="text-gray-500">Non ci sono ancora ricette in questa categoria.</p>
            )}
          </div>

          <h4 className="font-bold pb-2 mt-12 border-b border-gray-200">Most Popular</h4>
          <div className="mt-8 grid lg:grid-cols-3 gap-10">
            {popular.map((r) => <RecipeCard key={r.id} recipe={r} />)}
            {popular.length === 0 && (
              <p className="text-gray-500">Non ci sono ancora ricette in questa categoria.</p>
            )}
          </div>
        </div>
      )}

      {displayed > 0 && (
        <div className="mt-12 flex justify-center">
          <span className="btn bg-secondary-100 text-secondary-200 inline-block hover:shadow-inner transform hover:scale-125 hover:bg-opacity-50 transition ease-out duration-300">
            {displayed} recipes
          </span>
        </div>
      )}
    </div>
  );
}