
document.addEventListener("DOMContentLoaded", function () {
    const bookingsContainer = document.getElementById("bookings-list");

    const totalBookingsEl = document.getElementById("total-bookings");
    const upcomingStaysEl = document.getElementById("upcoming-stays");
    const completedStaysEl = document.getElementById("completed-stays");

    const emptyMessage = document.getElementById("bookings-empty");

    const API_URL = "../backend/booking/get_my_booking.php";

    // Prevent HTML injection when displaying database values
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[char];
        });
    }

    // Format dates for display
    function formatDate(dateValue) {
        if (!dateValue) return "Not available";

        const date = new Date(dateValue + "T00:00:00");

        if (Number.isNaN(date.getTime())) {
            return escapeHTML(dateValue);
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // Display an error message
    function showError(message) {
        emptyMessage.hidden = true;

        bookingsContainer.innerHTML = `
            <p class="bookings-empty">
                ${escapeHTML(message)}
            </p>
        `;
    }

    // Create a booking card
    function createBookingCard(booking) {
        const chaletName =
            booking.chalet_name ||
            booking.name ||
            "Coastal Chalet";

        const image = booking.chalet_image || booking.image || "";

        const checkIn = booking.check_in || "";
        const checkOut = booking.check_out || "";

        const price =
            booking.total_price ??
            booking.total_amount ??
            booking.price ??
            null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const checkoutDate = new Date(checkOut + "T00:00:00");

        const isUpcoming =
            checkOut &&
            !Number.isNaN(checkoutDate.getTime()) &&
            checkoutDate >= today;

        const status = isUpcoming ? "Upcoming" : "Completed";
        const statusClass = isUpcoming ? "upcoming" : "completed";

        const imageHTML = image
            ? `<img src="${escapeHTML(image)}"
                    alt="${escapeHTML(chaletName)}"
                    class="booking-photo"
                    onerror="this.style.display='none'">`
            : `<div class="booking-image">Azure Coast</div>`;

        const detailsLink = booking.chalet_id
            ? `<a href="chalet-details.html?id=${encodeURIComponent(booking.chalet_id)}"
                  class="details-btn">View Details</a>`
            : "";

        return `
            <div class="booking-card">

                ${imageHTML}

                <div class="booking-info">

                    <span class="booking-status ${statusClass}">
                        ${status}
                    </span>

                    <h3>${escapeHTML(chaletName)}</h3>

                    <p>
                        <strong>Check-in:</strong>
                        ${formatDate(checkIn)}
                    </p>

                    <p>
                        <strong>Check-out:</strong>
                        ${formatDate(checkOut)}
                    </p>

                    <p>
                        <strong>Total Price:</strong>
                        ${price !== null
                            ? escapeHTML(price) + " EGP"
                            : "Not available"}
                    </p>

                    ${detailsLink}

                </div>
            </div>
        `;
    }

    // Load bookings from the backend
    async function loadBookings() {
        try {
            const response = await fetch(API_URL, {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Unable to connect to the server.");
            }

            const result = await response.json();

            if (result.success === false) {
                throw new Error(
                    result.message || "Unable to load bookings."
                );
            }

            const bookings = Array.isArray(result)
                ? result
                : result.bookings;

            if (!Array.isArray(bookings)) {
                throw new Error("Invalid bookings data received.");
            }

            // Update statistics
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const upcomingBookings = bookings.filter(booking => {
                if (!booking.check_out) return false;

                const checkout = new Date(
                    booking.check_out + "T00:00:00"
                );

                return !Number.isNaN(checkout.getTime()) &&
                       checkout >= today;
            });

            const completedBookings = bookings.length - upcomingBookings.length;

            totalBookingsEl.textContent = bookings.length;
            upcomingStaysEl.textContent = upcomingBookings.length;
            completedStaysEl.textContent = completedBookings;

            // Handle empty bookings
            if (bookings.length === 0) {
                bookingsContainer.innerHTML = "";
                emptyMessage.hidden = false;
                return;
            }

            emptyMessage.hidden = true;

            // Display booking cards
            bookingsContainer.innerHTML = bookings
                .map(createBookingCard)
                .join("");

        } catch (error) {
            console.error("My Bookings Error:", error);

            totalBookingsEl.textContent = "0";
            upcomingStaysEl.textContent = "0";
            completedStaysEl.textContent = "0";

            showError(
                "Unable to load bookings. Please try again later."
            );
        }
    }

    loadBookings();
});
