export default function About() {
  return (
    <div className="mt-12 max-w-2xl">
      <header>
        <h2 className="text-gray-700 text-4xl font-semibold tracking-wider">About</h2>
        <h3 className="text-xl font-semibold tracking-wider">The Food Ninja story</h3>
      </header>

      <div className="mt-8 space-y-4 text-gray-600 leading-relaxed">
        <p>
          Food Ninja started as a small kitchen experiment and grew into a collection of
          quick, healthy and delicious recipes for people with busy lives.
        </p>
        <p>
          Every recipe here is tested by our team of ninja cooks: fast to prepare,
          full of flavor, and always made with simple ingredients you can find anywhere.
        </p>
        <p>
          Whether you are a stealthy home chef or a weekend warrior in the kitchen,
          there is something for you. Sign up to add your own recipes and share them
          with the community.
        </p>
      </div>
    </div>
  );
}