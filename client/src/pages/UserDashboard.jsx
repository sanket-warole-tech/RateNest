
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import api from "../services/api";

function UserDashboard() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState({
        name: "",
        address: ""
    });
    const [ratings, setRatings] = useState({});

    const fetchStores = async (filters = search) => {
        try {
            setLoading(true);

            const response = await api.get("/stores", {
                params: filters
            });

            const data = response.data.stores || response.data.data || [];
            setStores(data);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load stores"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStores();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchStores();
    };

    const handleReset = () => {
        const emptySearch = { name: "", address: "" };
        setSearch(emptySearch);
        fetchStores(emptySearch);
    };

    const handleRatingChange = (storeId, value) => {
        setRatings((prev) => ({
            ...prev,
            [storeId]: value
        }));
    };

    const handleSubmitRating = async (store) => {
        const rating = Number(ratings[store.id]);

        if (!rating || rating < 1 || rating > 5) {
            toast.error("Please select a rating from 1 to 5");
            return;
        }

        try {
            if (store.user_rating) {
                await api.put(`/ratings/${store.id}`, { rating });
                toast.success("Rating updated successfully");
            } else {
                await api.post("/ratings", {
                    store_id: store.id,
                    rating
                });
                toast.success("Rating submitted successfully");
            }

            setRatings((prev) => ({
                ...prev,
                [store.id]: ""
            }));

            fetchStores();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to submit rating"
            );
        }
    };

    return (
        <div className="dashboard-page">
            <Navbar />

            <main className="dashboard-container">
                <div className="dashboard-heading">
                    <h1>Explore Stores</h1>
                    <p>Discover stores and share your experience.</p>
                </div>

                <section className="search-section">
                    <form onSubmit={handleSearch} className="filter-form">
                        <input
                            type="text"
                            placeholder="Search by store name"
                            value={search.name}
                            onChange={(e) =>
                                setSearch({ ...search, name: e.target.value })
                            }
                        />

                        <input
                            type="text"
                            placeholder="Search by address"
                            value={search.address}
                            onChange={(e) =>
                                setSearch({ ...search, address: e.target.value })
                            }
                        />

                        <button type="submit">Search</button>
                        <button type="button" onClick={handleReset}>
                            Reset
                        </button>
                    </form>
                </section>

                <section className="store-grid">
                    {loading ? (
                        <p>Loading stores...</p>
                    ) : stores.length === 0 ? (
                        <p>No stores found.</p>
                    ) : (
                        stores.map((store) => (
                            <div className="store-card" key={store.id}>
                                <h2>{store.name}</h2>
                                <p className="store-address">
                                    {store.address}
                                </p>

                                <div className="store-rating">
                                    <span>Overall Rating</span>
                                    <strong>
                                        ⭐ {Number(store.overall_rating ?? 0).toFixed(1)} / 5
                                    </strong>
                                </div>

                                <div className="store-rating">
                                    <span>Your Rating</span>
                                    <strong>
                                        {store.user_rating
                                            ? `${store.user_rating} / 5`
                                            : "Not rated yet"}
                                    </strong>
                                </div>

                                <div className="rating-input">
                                    <label>
                                        {store.user_rating
                                            ? "Update your rating"
                                            : "Submit your rating"}
                                    </label>

                                    <select
                                        value={ratings[store.id] ?? ""}
                                        onChange={(e) =>
                                            handleRatingChange(
                                                store.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="">Select rating</option>
                                        {[1, 2, 3, 4, 5].map((value) => (
                                            <option key={value} value={value}>
                                                {value} Star{value > 1 ? "s" : ""}
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => handleSubmitRating(store)}
                                    >
                                        {store.user_rating
                                            ? "Update Rating"
                                            : "Submit Rating"}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserDashboard;
