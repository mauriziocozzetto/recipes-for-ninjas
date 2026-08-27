import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

export default function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.recipe(id)
      .then((recipe) => {
        setForm({
          title: recipe.title,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions,
          cook_time: recipe.cook_time,
          category: recipe.category,
        });
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (!user) {
    return (
      <div className="mt-12 text-center">
        <h2 className="text-3xl font-bold text-gray-700">Please log in</h2>
        <p className="mt-2 text-gray-500">You need an account to edit a recipe.</p>
        <div className="mt-6 flex justify-center gap-3">
          <a href="/login" className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">Log in</a>
          <a href="/signup" className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">Sign up</a>
        </div>
      </div>
    );
  }

  if (error) return <p className="mt-8 text-primary">{error}</p>;
  if (!form) return <p className="mt-8">Loading...</p>;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.updateRecipe(id, form);
      navigate(`/recipes/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-8 max-w-2xl">
      <header>
        <h2 className="text-gray-700 text-4xl font-semibold tracking-wider">Edit Recipe</h2>
        <h3 className="text-xl font-semibold tracking-wider">Update your ninja dish</h3>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {error && <div className="bg-primary bg-opacity-10 text-primary p-4 rounded">{error}</div>}

        <div>
          <label className="block text-sm font-bold mb-1">Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            placeholder="e.g. Dragon Fire Tacos"
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-1">Ingredients</label>
          <textarea
            name="ingredients"
            value={form.ingredients}
            onChange={handleChange}
            rows="4"
            className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            placeholder="One ingredient per line"
          />
        </div>

        <div>
          <label className="block text-sm font-bold mb-1">Instructions</label>
          <textarea
            name="instructions"
            value={form.instructions}
            onChange={handleChange}
            rows="6"
            className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            placeholder="The steps needed to make the recipe"
          />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold mb-1">Cook time (mins)</label>
            <input
              type="number"
              name="cook_time"
              value={form.cook_time}
              onChange={handleChange}
              min="0"
              className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full p-3 rounded bg-white border border-gray-200 focus:border-primary focus:outline-none"
            >
              <option value="latest">Latest</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
          <Link to={`/recipes/${id}`} className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}