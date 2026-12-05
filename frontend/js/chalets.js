// 1. تخزين بيانات الشاليهات في مصفوفة (Array)
// (مستقبلاً يمكنك جلب هذه البيانات من API أو قاعدة بيانات بنفس الشكل)
const chaletsData = [
    {
        id: 1,
        name: "Ocean Breeze Cabin",
        guests: 2,
        price: 120,
        image: "./imgs/image.png",
        alt: "Sunset Shore Resort"
    },
    {
        id: 2,
        name: "Sunset Cabin",
        guests: 4,
        price: 180,
        image: "./imgs/photo-1512917774080-9991f1c4c750.avif",
        alt: "Modern Glass Villa"
    },
    {
        id: 3,
        name: "Palm View Cabin",
        guests: 3,
        price: 150,
        image: "./imgs/photo-1600585154340-be6161a56a0c.avif",
        alt: "Forest Edge Haven"
    }
];

// 2. الإمساك بالحاوية من صفحة الـ HTML
const cabinsContainer = document.getElementById("cabins-container");

// 3. دالة لعرض الشاليهات ديناميكياً
function renderChalets(chalets) {
    // تفريغ الحاوية أولاً لتجنب التكرار عند إعادة العرض
    cabinsContainer.innerHTML = "";

    chalets.forEach(cabin => {
        // إنشاء كود الكارت باستخدام Template Literals (``)
        const cardHTML = `
            <article class="cabin-card">
                <img src="${cabin.image}" alt="${cabin.alt}" class="cabin-image">
                <div class="cabin-info">
                    <div class="cabin-details">
                        <h3>${cabin.name}</h3>
                        <p>${cabin.guests} Guests | $${cabin.price} / Night</p>
                    </div>
                    <a href="details.html?id=${cabin.id}" class="view-details">View Details →</a>
                </div>
            </article>
        `;

        // إضافة الكارت إلى الصفحة
        cabinsContainer.innerHTML += cardHTML;
    });
}

// 4. تشغيل الدالة بمجرد تحميل الصفحة
renderChalets(chaletsData);
