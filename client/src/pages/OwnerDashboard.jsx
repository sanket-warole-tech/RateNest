
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import api from "../services/api";

function OwnerDashboard() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);

    const [sortConfig, setSortConfig] = useState({
        sortBy: "name",
        order: "ASC"
    });

    const fetchDashboard = async () => {
        try {
            setLoading(true);

            const response = await api.get("/owner/dashboard");

            setStores(
                response.data.stores ||
                response.data.data ||
                []
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Unable to load owner dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleSortChange = (e) => {
        setSortConfig({
            ...sortConfig,
            [e.target.name]: e.target.value
        });
    };

    const getSortedUsers = (users = []) => {
        return [...users].sort((a, b) => {
            let valueA = a[sortConfig.sortBy];
            let valueB = b[sortConfig.sortBy];

            if (sortConfig.sortBy === "rating") {
                valueA = Number(valueA);
                valueB = Number(valueB);
                return sortConfig.order === "ASC"
                    ? valueA - valueB
                    : valueB - valueA;
            }

            const comparison = String(valueA || "").localeCompare(
                String(valueB || "")
            );

            return sortConfig.order === "ASC"
                ? comparison
                : -comparison;
        });
    };

    return (
        <div className="dashboard-page">
            <Navbar />

            <main className="dashboard-container">
                <div className="dashboard-heading">
                    <h1>Store Owner Dashboard</h1>
                    <p>
                        Track your store performance and customer feedback.
                    </p>
                </div>

                {loading ? (
                    <p>Loading dashboard...</p>
                ) : stores.length === 0 ? (
                    <div className="management-section">
                        <p>No stores found for your account.</p>
                    </div>
                ) : (
                    stores.map((store) => (
                        <section
                            className="management-section owner-store-section"
                            key={store.store_id}
                        >
                            <div className="owner-store-header">
                                <div>
                                    <h2>{store.store_name}</h2>
                                    <p>{store.store_address}</p>
                                </div>

                                <div className="owner-rating-summary">
                                    <strong>
                                        ⭐ {Number(store.average_rating).toFixed(1)} / 5
                                    </strong>
                                    <span>Average Rating</span>
                                </div>
                            </div>

                            <div className="owner-total-ratings">
                                <strong>{store.total_ratings}</strong>
                                <span>Total Ratings Received</span>
                            </div>

                            <h3>Customer Ratings</h3>

                            {!store.users || store.users.length === 0 ? (
                                <p className="owner-empty">
                                    No users have rated this store yet.
                                </p>
                            ) : (
                                <>
                                    <div className="filter-form owner-sort-form">
                                        <select
                                            name="sortBy"
                                            value={sortConfig.sortBy}
                                            onChange={handleSortChange}
                                        >
                                            <option value="name">Sort by Name</option>
                                            <option value="email">Sort by Email</option>
                                            <option value="rating">Sort by Rating</option>
                                        </select>

                                        <select
                                            name="order"
                                            value={sortConfig.order}
                                            onChange={handleSortChange}
                                        >
                                            <option value="ASC">Ascending</option>
                                            <option value="DESC">Descending</option>
                                        </select>
                                    </div>

                                    <div className="table-wrapper">
                                        <table className="data-table">
                                            <thead>
                                                <tr>
                                                    <th>User Name</th>
                                                    <th>Email</th>
                                                    <th>Rating</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {getSortedUsers(store.users).map((user) => (
                                                    <tr key={user.user_id}>
                                                        <td>{user.name}</td>
                                                        <td>{user.email}</td>
                                                        <td>⭐ {user.rating} / 5</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </section>
                    ))
                )}
            </main>
        </div>
    );
}

export default OwnerDashboard;
