
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

function Signup() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        address: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const name = formData.name.trim();
        const email = formData.email.trim();
        const address = formData.address.trim();
        const password = formData.password;

        if (name.length < 20 || name.length > 60) {
            toast.error("Name must contain 20–60 characters");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid email address");
            return;
        }

        if (!address || address.length > 400) {
            toast.error("Address is required and cannot exceed 400 characters");
            return;
        }

        if (
            password.length < 8 ||
            password.length > 16 ||
            !/[A-Z]/.test(password) ||
            !/[^A-Za-z0-9]/.test(password)
        ) {
            toast.error(
                "Password must be 8–16 characters with an uppercase letter and special character"
            );
            return;
        }

        try {
            setLoading(true);

            await api.post("/auth/signup", {
                name,
                email,
                password,
                address
            });

            toast.success("Account created successfully!");
            navigate("/login");

        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.response?.data?.errors?.join(", ") ||
                "Signup failed";

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card signup-card">
                <h1>RateNest</h1>

                <p className="auth-subtitle">
                    Join our community of store reviewers.
                </p>

                <h2>Create Account</h2>
                <p>Register as a normal user.</p>

                <form onSubmit={handleSubmit}>
                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your full name (20–60 characters)"
                        value={formData.name}
                        onChange={handleChange}
                        minLength={20}
                        maxLength={60}
                        required
                    />

                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="8–16 characters, uppercase and special character"
                        value={formData.password}
                        onChange={handleChange}
                        minLength={8}
                        maxLength={16}
                        required
                    />

                    <label>Address</label>
                    <textarea
                        name="address"
                        placeholder="Enter your address"
                        value={formData.address}
                        onChange={handleChange}
                        maxLength={400}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                <p className="auth-footer">
                    Already registered? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default Signup;
