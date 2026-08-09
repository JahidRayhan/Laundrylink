import { useState, FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../api/auth";
import { useAppDispatch } from "../hooks/redux";
import { setCredentials } from "../store/authSlice";

export default function Register() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authApi.registerShopOwner(form);
      const { token, user } = res.data.data;
      dispatch(setCredentials({ token, user }));
      navigate("/shop");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="font-display font-bold text-2xl text-denim-600 tracking-tight">
            LaundryLink
          </div>
          <div className="text-sm text-ink-soft mt-1">Register your laundry business</div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-line rounded-card p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Your full name</label>
            <input
              required
              value={form.fullName}
              onChange={update("fullName")}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={update("email")}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Phone</label>
            <input
              required
              value={form.phone}
              onChange={update("phone")}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={update("password")}
              className="w-full px-3 py-2 border border-line rounded-card text-sm focus:border-denim-500 outline-none"
            />
          </div>

          {error && <div className="text-sm text-danger">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-denim-500 hover:bg-denim-600 text-white text-sm font-medium py-2.5 rounded-card transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-ink-soft mt-4">
          Already registered?{" "}
          <Link to="/login" className="text-denim-500 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
