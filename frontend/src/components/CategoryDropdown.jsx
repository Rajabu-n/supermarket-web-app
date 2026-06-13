function CategoryDropdown({ setCategory }) {
  return (
    <select onChange={(e) => setCategory(e.target.value)}>
      <option value="">All</option>
      <option value="groceries">Groceries</option>
      <option value="fruits">Fruits</option>
      <option value="vegetables">Vegetables</option>
    </select>
  );
}

export default CategoryDropdown;
