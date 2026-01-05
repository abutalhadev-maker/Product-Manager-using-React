import { useEffect, useMemo, useState } from "react";
import "./App.css";

export default function App() {
  const [products, setProducts] = useState([
    { id: 1, name: "Laptop", price: 55000, category: "Electronics", stock: 12, description: "Work laptop" },
    { id: 2, name: "Phone", price: 25000, category: "Electronics", stock: 30, description: "" },
    { id: 3, name: "Shoes", price: 1800, category: "Fashion", stock: 8, description: "" },
  ]);

  const [view, setView] = useState("list");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");          // debounced value
  const [editing, setEditing] = useState(null);    // product being edited
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
    stock: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // -------- Debounce search (500ms) --------
  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 500);
    return () => clearTimeout(t);
  }, [search]);

  // -------- Filtered list --------
  const filtered = useMemo(() => {
    return products.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [products, query]);

  // -------- Pagination --------
  const totalPages = Math.ceil(filtered.length / pageSize);
  const items = filtered.slice((page - 1) * pageSize, page * pageSize);

  // -------- Handle form changes --------
  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // -------- Validate --------
  const validate = () => {
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.price) err.price = "Price is required";
    if (!form.category.trim()) err.category = "Category is required";
    return err;
  };

  // -------- Save product (add / edit) --------
  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) return;

    if (editing) {
      setProducts(products.map(p =>
        p.id === editing ? { ...form, id: editing, price: +form.price, stock: +form.stock || 0 } : p
      ));
    } else {
      setProducts([
        ...products,
        {
          ...form,
          id: Date.now(),
          price: +form.price,
          stock: +form.stock || 0,
        },
      ]);
    }

    setForm({ name: "", price: "", category: "", stock: "", description: "" });
    setEditing(null);
  };

  // -------- Edit product --------
  const startEdit = (p) => {
    setEditing(p.id);
    setForm(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <h2>PRODUCT MANAGER</h2>

      {/* -------- Toolbar -------- */}
      <div className="toolbar">
        <input
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="toggle">
          <button
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            List
          </button>
          <button
            className={view === "card" ? "active" : ""}
            onClick={() => setView("card")}
          >
            Cards
          </button>
        </div>
      </div>

      {/* -------- List View -------- */}
      {view === "list" && (
        <table className="list">
          <thead>
            <tr>
              <th>Name</th><th>Price</th><th>Category</th><th>Stock</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(p => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>₹{p.price}</td>
                <td>{p.category}</td>
                <td>{p.stock}</td>
                <td>
                  <button onClick={() => startEdit(p)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* -------- Card View -------- */}
      {view === "card" && (
        <div className="grid cards">
          {items.map(p => (
            <div className="card" key={p.id}>
              <h4>Name : {p.name}</h4>
              <p><b>Price : ₹{p.price}</b></p>
              <p><b>Category : {p.category}</b></p>
              <p><b>Stock: {p.stock}</b></p>
              {/* <small>{p.description}</small> */}
              <button onClick={() => startEdit(p)}>Edit</button>
            </div>
          ))}
        </div>
      )}

      {/* -------- Pagination -------- */}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>
          Prev
        </button>

        <span>{page} / {totalPages || 1}</span>

        <button
          disabled={page === totalPages || totalPages === 0}
          onClick={() => setPage(p => p + 1)}
        >
          Next
        </button>
      </div>

      {/* Form to add the product */}

      {/* -------- Form -------- */}
      <form className="card" onSubmit={handleSubmit}>
        <h3>{editing ? "Edit Product" : "Add Product"}</h3>

        <div className="grid">
          <label>
            Name*
            <input name="name" value={form.name} onChange={updateField} />
            {errors.name && <span className="error">{errors.name}</span>}
          </label>

          <label>
            Price*
            <input type="number" name="price" value={form.price} onChange={updateField} />
            {errors.price && <span className="error">{errors.price}</span>}
          </label>

          <label>
            Category*
            <input name="category" value={form.category} onChange={updateField} />
            {errors.category && <span className="error">{errors.category}</span>}
          </label>

          <label>
            Stock
            <input type="number" name="stock" value={form.stock} onChange={updateField} />
          </label>
        </div>

        <label>
          Description
          <textarea name="description" value={form.description} onChange={updateField} />
        </label>

        <button className="primary">{editing ? "Update" : "Add"}</button>
      </form>
    </div>
  );
}
