import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import ConfirmDialog from '../components/ConfirmDialog';

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.recipe(id)
      .then(setRecipe)
      .catch((e) => setError(e.message));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.deleteRecipe(id);
      navigate('/');
    } catch (e) {
      setError(e.message);
      setShowDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  if (error) return <p className="mt-8 text-primary">{error}</p>;
  if (!recipe) return <p className="mt-8">Loading...</p>;

  const isOwner = user && recipe.user_id != null && user.id === recipe.user_id;

  return (
    <div className="mt-8">
      <Link to="/" className="text-sm text-primary hover:underline">&larr; Back to recipes</Link>

      <div className="card mt-4 hover:shadow-lg max-w-2xl">
        <img src={recipe.image_url || 'https://placehold.co/800x400'} alt={recipe.title} className="w-full h-64 object-cover" />
        <div className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-gray-700 tracking-wider">{recipe.title}</h2>
            <span className="badge relative ml-2">
              <svg className="inline-block w-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>{recipe.cook_time} mins</span>
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-1">Recipe by {recipe.username || 'Anonymous'}</p>

          {recipe.ingredients && (
            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-2">Ingredients</h3>
              <ul className="mt-3 space-y-1 list-disc list-inside text-gray-600 leading-relaxed">
                {recipe.ingredients.split('\n').filter(Boolean).map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {recipe.instructions && (
            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 border-b border-gray-200 pb-2">Instructions</h3>
              <ol className="mt-3 space-y-2 list-decimal list-inside text-gray-600 leading-relaxed">
                {recipe.instructions.split('\n').filter(Boolean).map((step, i) => (
                  <li key={i}>{step.replace(/^\d+[.)]\s*/, '')}</li>
                ))}
              </ol>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            {isOwner && (
              <>
                <Link to={`/recipes/${recipe.id}/edit`} className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500">
                  Edit
                </Link>
                <button
                  onClick={() => setShowDelete(true)}
                  className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={showDelete}
        title="Delete recipe"
        message={`Are you sure you want to delete "${recipe.title}"? This action cannot be undone.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}