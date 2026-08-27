import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

export default function AddRecipe() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    ingredients: '',
    instructions: '',
    cook_time: 25,
    category: 'latest',
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('ingredients', form.ingredients);
      fd.append('instructions', form.instructions);
      fd.append('cook_time', form.cook_time);
      fd.append('category', form.category);
      if (image) fd.append('image', image);
      await api.createRecipe(fd);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="mt-12 text-center">
        <h2 className="text-3xl font-bold text-gray-700">Please log in</h2>
        <p className="mt-2 text-gray-500">You need an account to add a recipe.</p>
        <div className="mt-6 flex justify-center gap-3">
          <a href="/login" className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">Log in</a>
          <a href="/signup" className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">Sign up</a>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 max-w-2xl">
      <header>
        <h2 className="text-gray-700 text-4xl font-semibold tracking-wider">Add a Recipe</h2>
        <h3 className="text-xl font-semibold tracking-wider">Share your ninja dish</h3>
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

        <div>
          <label className="block text-sm font-bold mb-1">Image (optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="w-full p-3 rounded bg-white border border-gray-200 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-secondary-100 file:text-secondary-200 file:font-bold file:text-xs file:uppercase file:tracking-wider cursor-pointer"
          />
          {preview && (
            <img src={preview} alt="preview" className="mt-3 h-32 w-full object-cover rounded" />
          )}
          {!preview && (
            <p className="text-xs text-gray-400 mt-1">
              No file chosen? A standard image will be used.
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Add recipe'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            disabled={saving}
            className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}