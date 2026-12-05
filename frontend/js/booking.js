document.addEventListener("DOMContentLoaded", function () {

    const form = document.querySelector("form");
    if (!form) {
        console.log("مفيش فورم");
        return;
    }

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        // نجيب القيم مباشرة بالـ ID
        const fullName = document.getElementById("full_name")?.value.trim();
        const email = document.getElementById("email")?.value.trim();
        const checkIn = document.getElementById("check_in")?.value;
        const checkOut = document.getElementById("check_out")?.value;

        console.log("البيانات:", { fullName, email, checkIn, checkOut});

        if (!fullName || !email || !checkIn || !checkOut) {
            alert("من فضلك املأ كل البيانات");
            return;
        }
        if (new Date(checkIn) >= new Date(checkOut)) {
            alert("تاريخ الوصول لازم يكون قبل تاريخ المغادرة");
            return;
        }

        const data = {
            cabin_id: 1,
            full_name: fullName,
            email: email,
            check_in: checkIn,
            check_out: checkOut,
        };

        try {
            const response = await fetch("http://localhost/The-Wild-Oasis/backend/bookings/create_booking.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.text();
            console.log("رد السيرفر:", result);

            if (result.trim() === "success") {
                alert("تم الحجز بنجاح!"); // momken abaa ashelha 
                window.location.href = "my-bookings.html"; // نروح لصفحة الحجوزات
            } else {
                alert("حدث خطأ: " + result);
            }

        } catch (error) {
            console.error(error);
            alert("فشل الاتصال بالسيرفر");
        }
    });
});
