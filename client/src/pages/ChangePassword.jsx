
import { useState } from "react";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import api from "../services/api";

function ChangePassword() {
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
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

        const { currentPassword, newPassword, confirmPassword } = formData;

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        if (newPassword.length < 8 || newPassword.length > 16) {
            toast.error("Password must contain 8 to 16 characters");
            return;
        }

        if (!/[A-Z]/.test(newPassword)) {
            toast.error("Password must contain at least one uppercase letter");
            return;
        }

        if (!/[^A-Za-z0-9]/.test(newPassword)) {
            toast.error("Password must contain at least one special character");
            return;
        }

        if (currentPassword === newPassword) {
            toast.error("New password must be different from current password");
            return;
        }

        try {
            setLoading(true);

            const response = await api.put("/auth/change-password", {
                currentPassword,
                newPassword
            });

            toast.success(
                response.data.message || "Password changed successfully"
            );

            setFormData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to change password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-page">
            <Navbar />

            <main className="dashboard-container">
                <div className="dashboard-heading">
                    <h1>Change Password</h1>
                    <p>Keep your RateNest account secure.</p>
                </div>

                <section className="password-section">
                    <form onSubmit={handleSubmit} className="password-form">

                        <div className="form-group">
                            <label>Current Password</label>
                            <input
                                type="password"
                                name="currentPassword"
                                placeholder="Enter current password"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                name="newPassword"
                                placeholder="Enter new password"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="password-rules">
                            <strong>Password Requirements</strong>
                            <ul>
                                <li>8 to 16 characters</li>
                                <li>At least one uppercase letter</li>
                                <li>At least one special character</li>
                            </ul>
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default ChangePassword;
