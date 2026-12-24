import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import Navbar from "../components/Navbar";

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStores: 0,
        totalRatings: 0
    });

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showUserDetails, setShowUserDetails] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // Store Management State
    const [stores, setStores] = useState([]);
    const [storeLoading, setStoreLoading] = useState(true);

    const [storeFilters, setStoreFilters] = useState({
        name: "",
        email: "",
        address: "",
        sortBy: "name",
        order: "ASC"
    });

    const [filters, setFilters] = useState({
        name: "",
        email: "",
        address: "",
        role: "",
        sortBy: "name",
        order: "ASC"
    });

    const [userForm, setUserForm] = useState({
        name: "",
        email: "",
        password: "",
        address: "",
        role: "USER"
    });

    const [storeForm, setStoreForm] = useState({
        name: "",
        email: "",
        address: "",
        owner_id: ""
    });

    const [addingStore, setAddingStore] = useState(false);
    const [addingUser, setAddingUser] = useState(false);

    useEffect(() => {
        fetchDashboardStats();
        fetchUsers();
        fetchStores();
    }, []);

    // Fetch Dashboard Statistics
    const fetchDashboardStats = async () => {
        try {
            const response = await api.get("/admin/dashboard");

            const data = response.data.statistics;

            setStats({
                totalUsers: Number(data.total_users),
                totalStores: Number(data.total_stores),
                totalRatings: Number(data.total_ratings)
            });
        } catch (error) {
            toast.error("Unable to load dashboard statistics");
        }
    };

    // Fetch Users
    const fetchUsers = async (searchFilters = filters) => {
        try {
            setLoading(true);

            const response = await api.get("/admin/users", {
                params: searchFilters
            });

            const data = response.data.data || response.data;

            setUsers(
                Array.isArray(data)
                    ? data
                    : data.users || []
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load users"
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch Individual User Details
    const fetchUserDetails = async (userId) => {
        try {
            setDetailsLoading(true);
            setShowUserDetails(true);

            const response = await api.get(`/admin/users/${userId}`);

            setSelectedUser(
                response.data.user || response.data.data || response.data
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load user details"
            );

            setShowUserDetails(false);
        } finally {
            setDetailsLoading(false);
        }
    };

    // Fetch Stores
    const fetchStores = async (searchFilters = storeFilters) => {
        try {
            setStoreLoading(true);

            const response = await api.get("/admin/stores", {
                params: searchFilters
            });

            const data = response.data.data || response.data;

            setStores(
                Array.isArray(data)
                    ? data
                    : data.stores || []
            );
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load stores"
            );
        } finally {
            setStoreLoading(false);
        }
    };

    // User Filters
    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchUsers(filters);
    };

    const handleReset = () => {
        const defaultFilters = {
            name: "",
            email: "",
            address: "",
            role: "",
            sortBy: "name",
            order: "ASC"
        };

        setFilters(defaultFilters);
        fetchUsers(defaultFilters);
    };

    // Store Filters
    const handleStoreFilterChange = (e) => {
        setStoreFilters({
            ...storeFilters,
            [e.target.name]: e.target.value
        });
    };

    const handleStoreSearch = (e) => {
        e.preventDefault();
        fetchStores(storeFilters);
    };

    const handleStoreReset = () => {
        const defaultFilters = {
            name: "",
            email: "",
            address: "",
            sortBy: "name",
            order: "ASC"
        };

        setStoreFilters(defaultFilters);
        fetchStores(defaultFilters);
    };

    // Add User
    const handleUserFormChange = (e) => {
        setUserForm({
            ...userForm,
            [e.target.name]: e.target.value
        });
    };

    const handleAddUser = async (e) => {
        e.preventDefault();

        const name = userForm.name.trim();
        const email = userForm.email.trim();
        const address = userForm.address.trim();
        const password = userForm.password;

        if (name.length < 20 || name.length > 60) {
            toast.error("Name must contain 20–60 characters");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid email address");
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

        if (!address || address.length > 400) {
            toast.error(
                "Address is required and cannot exceed 400 characters"
            );
            return;
        }

        try {
            setAddingUser(true);

            await api.post("/admin/users", {
                name,
                email,
                password,
                address,
                role: userForm.role
            });

            toast.success("User created successfully!");

            setUserForm({
                name: "",
                email: "",
                password: "",
                address: "",
                role: "USER"
            });

            fetchUsers();
            fetchDashboardStats();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.response?.data?.errors?.join(", ") ||
                "Unable to create user"
            );
        } finally {
            setAddingUser(false);
        }
    };

    // Add Store
    const handleStoreFormChange = (e) => {
        setStoreForm({
            ...storeForm,
            [e.target.name]: e.target.value
        });
    };

    const handleAddStore = async (e) => {
        e.preventDefault();

        const name = storeForm.name.trim();
        const email = storeForm.email.trim();
        const address = storeForm.address.trim();

        if (name.length < 20 || name.length > 60) {
            toast.error("Store name must contain 20–60 characters");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid store email address");
            return;
        }

        if (!address || address.length > 400) {
            toast.error(
                "Store address is required and cannot exceed 400 characters"
            );
            return;
        }

        if (!storeForm.owner_id) {
            toast.error("Please select a store owner");
            return;
        }

        try {
            setAddingStore(true);

            await api.post("/admin/stores", {
                name,
                email,
                address,
                owner_id: Number(storeForm.owner_id)
            });

            toast.success("Store added successfully!");

            setStoreForm({
                name: "",
                email: "",
                address: "",
                owner_id: ""
            });

            fetchDashboardStats();
            fetchStores();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                error.response?.data?.errors?.join(", ") ||
                "Unable to add store"
            );
        } finally {
            setAddingStore(false);
        }
    };

    return (
        <>
            <Navbar />

            <main className="dashboard-container">
                <h1>Admin Dashboard</h1>

                <p className="dashboard-subtitle">
                    Manage users, stores and ratings across RateNest.
                </p>

                {/* Dashboard Statistics */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <h3>Total Users</h3>
                        <p>{stats.totalUsers}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Stores</h3>
                        <p>{stats.totalStores}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Total Ratings</h3>
                        <p>{stats.totalRatings}</p>
                    </div>
                </div>

                {/* Add User */}
                <section className="management-section">
                    <h2>Add New User</h2>

                    <form className="add-form" onSubmit={handleAddUser}>
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name (20–60 characters)"
                            value={userForm.name}
                            onChange={handleUserFormChange}
                            minLength={20}
                            maxLength={60}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={userForm.email}
                            onChange={handleUserFormChange}
                            required
                        />

                        <input
                            type="password"
                            name="password"
                            placeholder="Password (8–16 characters)"
                            value={userForm.password}
                            onChange={handleUserFormChange}
                            minLength={8}
                            maxLength={16}
                            required
                        />

                        <textarea
                            name="address"
                            placeholder="Address"
                            value={userForm.address}
                            onChange={handleUserFormChange}
                            maxLength={400}
                            required
                        />

                        <select
                            name="role"
                            value={userForm.role}
                            onChange={handleUserFormChange}
                        >
                            <option value="USER">Normal User</option>
                            <option value="ADMIN">Administrator</option>
                        </select>

                        <button type="submit" disabled={addingUser}>
                            {addingUser ? "Creating..." : "Add User"}
                        </button>
                    </form>
                </section>

                {/* Add Store */}
                <section className="management-section">
                    <h2>Add New Store</h2>

                    <form className="add-form" onSubmit={handleAddStore}>
                        <input
                            type="text"
                            name="name"
                            placeholder="Store Name (20–60 characters)"
                            value={storeForm.name}
                            onChange={handleStoreFormChange}
                            minLength={20}
                            maxLength={60}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Store Email Address"
                            value={storeForm.email}
                            onChange={handleStoreFormChange}
                            required
                        />

                        <textarea
                            name="address"
                            placeholder="Store Address"
                            value={storeForm.address}
                            onChange={handleStoreFormChange}
                            maxLength={400}
                            required
                        />

                        <select
                            name="owner_id"
                            value={storeForm.owner_id}
                            onChange={handleStoreFormChange}
                            required
                        >
                            <option value="">Select Store Owner</option>

                            {users
                                .filter((user) => user.role === "STORE_OWNER")
                                .map((owner) => (
                                    <option key={owner.id} value={owner.id}>
                                        {owner.name} ({owner.email})
                                    </option>
                                ))}
                        </select>

                        <button type="submit" disabled={addingStore}>
                            {addingStore ? "Adding Store..." : "Add Store"}
                        </button>
                    </form>
                </section>

                {/* User Management */}
                <section className="management-section">
                    <h2>User Management</h2>

                    <form className="filter-form" onSubmit={handleSearch}>
                        <input
                            name="name"
                            placeholder="Search by name"
                            value={filters.name}
                            onChange={handleFilterChange}
                        />

                        <input
                            name="email"
                            placeholder="Search by email"
                            value={filters.email}
                            onChange={handleFilterChange}
                        />

                        <input
                            name="address"
                            placeholder="Search by address"
                            value={filters.address}
                            onChange={handleFilterChange}
                        />

                        <select
                            name="role"
                            value={filters.role}
                            onChange={handleFilterChange}
                        >
                            <option value="">All Roles</option>
                            <option value="ADMIN">Admin</option>
                            <option value="USER">Normal User</option>
                            <option value="STORE_OWNER">Store Owner</option>
                        </select>

                        <select
                            name="sortBy"
                            value={filters.sortBy}
                            onChange={handleFilterChange}
                        >
                            <option value="name">Sort by Name</option>
                            <option value="email">Sort by Email</option>
                            <option value="address">Sort by Address</option>
                            <option value="role">Sort by Role</option>
                        </select>

                        <select
                            name="order"
                            value={filters.order}
                            onChange={handleFilterChange}
                        >
                            <option value="ASC">Ascending</option>
                            <option value="DESC">Descending</option>
                        </select>

                        <button type="submit">Search</button>

                        <button type="button" onClick={handleReset}>
                            Reset
                        </button>
                    </form>

                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Address</th>
                                    <th>Role</th>
                                    <th>Rating</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="6">Loading users...</td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan="6">No users found.</td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>{user.address}</td>
                                            <td>{user.role}</td>

                                            <td>
                                                {user.role === "STORE_OWNER"
                                                    ? `⭐ ${Number(user.rating ?? 0).toFixed(1)}`
                                                    : "-"}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="view-details-btn"
                                                    onClick={() =>
                                                        fetchUserDetails(user.id)
                                                    }
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* User Details Modal */}
                {showUserDetails && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h2>User Details</h2>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowUserDetails(false);
                                        setSelectedUser(null);
                                    }}
                                >
                                    ×
                                </button>
                            </div>

                            {detailsLoading ? (
                                <p>Loading user details...</p>
                            ) : selectedUser ? (
                                <div className="user-details">
                                    <p>
                                        <strong>Name:</strong>{" "}
                                        {selectedUser.name}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {selectedUser.email}
                                    </p>

                                    <p>
                                        <strong>Address:</strong>{" "}
                                        {selectedUser.address}
                                    </p>

                                    <p>
                                        <strong>Role:</strong>{" "}
                                        {selectedUser.role}
                                    </p>

                                    {selectedUser.role === "STORE_OWNER" && (
                                        <p>
                                            <strong>Average Rating:</strong>{" "}
                                            ⭐ {Number(
                                                selectedUser.average_rating ??
                                                selectedUser.rating ??
                                                0
                                            ).toFixed(1)}
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <p>User details unavailable.</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Store Management */}
                <section className="management-section">
                    <h2>Store Management</h2>

                    <form
                        className="filter-form"
                        onSubmit={handleStoreSearch}
                    >
                        <input
                            name="name"
                            placeholder="Search by store name"
                            value={storeFilters.name}
                            onChange={handleStoreFilterChange}
                        />

                        <input
                            name="email"
                            placeholder="Search by email"
                            value={storeFilters.email}
                            onChange={handleStoreFilterChange}
                        />

                        <input
                            name="address"
                            placeholder="Search by address"
                            value={storeFilters.address}
                            onChange={handleStoreFilterChange}
                        />

                        <select
                            name="sortBy"
                            value={storeFilters.sortBy}
                            onChange={handleStoreFilterChange}
                        >
                            <option value="name">Sort by Name</option>
                            <option value="email">Sort by Email</option>
                            <option value="address">Sort by Address</option>
                        </select>

                        <select
                            name="order"
                            value={storeFilters.order}
                            onChange={handleStoreFilterChange}
                        >
                            <option value="ASC">Ascending</option>
                            <option value="DESC">Descending</option>
                        </select>

                        <button type="submit">Search</button>

                        <button
                            type="button"
                            onClick={handleStoreReset}
                        >
                            Reset
                        </button>
                    </form>

                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Store Name</th>
                                    <th>Email</th>
                                    <th>Address</th>
                                    <th>Average Rating</th>
                                </tr>
                            </thead>

                            <tbody>
                                {storeLoading ? (
                                    <tr>
                                        <td colSpan="4">Loading stores...</td>
                                    </tr>
                                ) : stores.length === 0 ? (
                                    <tr>
                                        <td colSpan="4">No stores found.</td>
                                    </tr>
                                ) : (
                                    stores.map((store) => (
                                        <tr key={store.id}>
                                            <td>{store.name}</td>
                                            <td>{store.email}</td>
                                            <td>{store.address}</td>
                                            <td>
                                                ⭐ {Number(
                                                    store.rating ?? 0
                                                ).toFixed(1)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </>
    );
}

export default AdminDashboard;