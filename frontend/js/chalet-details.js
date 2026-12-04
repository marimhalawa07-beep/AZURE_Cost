
 const chalets = {
  "1": {
    name: "Ocean Breeze Chalet",
    guests: "2 Guests",
    price: "$120 / Night",
    location: "North Coast, Egypt",
   image: "images/Ocean Breeze Chalet.jpg",
    description: "Enjoy a peaceful stay near the sea in this cozy chalet."
  },
       
  "2": {
    name: "Sunset Chalet",
    guests: "5 Guests",
    price: "$180 / Night",
    location: "North Coast, Egypt",
    image: "images/Sunset Chalet.jpg",
    description: "A comfortable chalet with a relaxing view and space for the whole family."
  },

  "3": {
    name: "Palm View Chalet",
    guests: "3 Guests",
    price: "$150 / Night",
    location: "North Coast, Egypt",
    image: "images/Palm View Chalet.jpg",
    description: "Relax in a modern chalet surrounded by greenery."
  }
};

const params = new URLSearchParams(window.location.search);
const chaletId = params.get("id");
const chalet = chalets[chaletId] || chalets["1"];

document.getElementById("chalet-name").textContent = chalet.name;
document.getElementById("chalet-guests").textContent = chalet.guests;
document.getElementById("chalet-price").textContent = chalet.price;
document.getElementById("chalet-location").textContent = chalet.location;
document.getElementById("chalet-description").textContent = chalet.description;
 
document.getElementById("chalet-summary").textContent =
  `${chalet.location} · ${chalet.guests} · ${chalet.price}`;

const chaletImage = document.getElementById("chalet-image");
chaletImage.src = chalet.image;
chaletImage.alt = chalet.name;