/* Data produk bawaan LARASSENA - dipakai oleh toko (app.js) dan admin (admin.js) */
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Batik Plumpungan",
    category: "Fashion & Batik",
    price: 185000,
    image: "img/batik-plumpungan.jpg",
    tag: "Local Heritage",
    description: "Batik khas Salatiga dengan motif yang memiliki nilai sejarah dan budaya.",
    variants: {
      Motif: ["Plumpungan Klasik", "Plumpungan Modern"],
      Ukuran: ["2 Meter", "2,5 Meter"]
    }
  },
  {
    id: 2,
    name: "Batik Selotigo",
    category: "Fashion & Batik",
    price: 165000,
    image: "img/batik-selotigo.jpg",
    tag: "Traditional",
    description: "Kain batik dengan sentuhan motif khas daerah.",
    variants: {
      Motif: ["Klasik", "Kontemporer"],
      Ukuran: ["2 Meter", "2,5 Meter"]
    }
  },
  {
    id: 3,
    name: "Baju Pesona Rejasa",
    category: "Fashion & Batik",
    price: 175000,
    image: "img/rejasa-baju.jpg",
    tag: "Fashion",
    description: "Pakaian dengan sentuhan motif lokal yang menarik.",
    variants: {
      Warna: ["Cokelat", "Hitam", "Cream"],
      Ukuran: ["S", "M", "L", "XL"]
    }
  },
  {
    id: 4,
    name: "Tas Pesona Rejasa",
    category: "Fashion & Batik",
    price: 95000,
    image: "img/rejasa-tas.jpg",
    tag: "Favorite",
    description: "Tas dengan desain menarik untuk aktivitas sehari-hari.",
    variants: {
      Warna: ["Cokelat", "Hitam", "Cream"],
      Model: ["Tote Bag", "Hand Bag"]
    }
  },
  {
    id: 5,
    name: "Sepatu Pesona Rejasa",
    category: "Fashion & Batik",
    price: 145000,
    image: "img/rejasa-sepatu.jpg",
    tag: "Fashion",
    description: "Sepatu dengan desain unik dan nyaman digunakan.",
    variants: {
      Warna: ["Cokelat", "Hitam"],
      Ukuran: ["36", "37", "38", "39", "40", "41", "42"]
    }
  },
  {
    id: 6,
    name: "Aksesori Pesona Rejasa",
    category: "Fashion & Batik",
    price: 45000,
    image: "img/Aksesoris Rejasa.jpeg",
    tag: "Cute Things",
    description: "Aksesori bernuansa lokal untuk melengkapi penampilan.",
    variants: {
      Warna: ["Cokelat", "Cream", "Hitam"],
      Model: ["Model A", "Model B", "Model C"]
    }
  },
  {
    id: 7,
    name: "Dompet Pesona Rejasa",
    category: "Fashion & Batik",
    price: 65000,
    image: "img/rejasa-dompet.jpg",
    tag: "Daily Essential",
    description: "Dompet praktis dengan desain menarik.",
    variants: {
      Warna: ["Cokelat", "Hitam", "Cream"]
    }
  },
  {
    id: 8,
    name: "Keramik Naruna",
    category: "Kerajinan",
    price: 85000,
    image: "img/keramik-naruna.jpg",
    tag: "Handmade",
    description: "Kerajinan keramik dengan nilai estetika dan sentuhan seni.",
    variants: {
      Bentuk: ["Vas", "Gelas", "Hiasan"],
      Warna: ["Cream", "Cokelat", "Putih"]
    }
  },
  {
    id: 9,
    name: "Enting-Enting Gepuk",
    category: "Makanan",
    price: 28000,
    image: "img/enting-enting.jpg",
    tag: "Best Seller",
    description: "Camilan khas Salatiga dengan cita rasa kacang yang khas.",
    variants: {
      Rasa: ["Original"],
      Kemasan: ["Kecil", "Besar"]
    }
  },
  {
    id: 10,
    name: "Ampyang",
    category: "Makanan",
    price: 22000,
    image: "img/ampyang.jpg",
    tag: "Traditional Snack",
    description: "Camilan tradisional berbahan kacang dan gula jawa.",
    variants: {
      Rasa: ["Original"],
      Kemasan: ["Kecil", "Besar"]
    }
  },
  {
    id: 11,
    name: "Keripik Paru",
    category: "Makanan",
    price: 35000,
    image: "img/keripik-paru.jpg",
    tag: "Favorite",
    description: "Camilan renyah yang cocok untuk teman bersantai.",
    variants: {
      Rasa: ["Original", "Pedas"],
      Kemasan: ["100 gram", "250 gram"]
    }
  },
  {
    id: 12,
    name: "Gethuk Kethek",
    category: "Makanan",
    price: 25000,
    image: "img/gethuk-kethek.jpg",
    tag: "Local Favorite",
    description: "Olahan singkong tradisional yang menjadi salah satu kuliner khas daerah.",
    variants: {
      Rasa: ["Original"],
      Kemasan: ["Satuan", "Paket"]
    }
  },
  {
    id: 13,
    name: "Singkong Keju",
    category: "Makanan",
    price: 30000,
    image: "img/singkong-keju.jpg",
    tag: "Snack Time",
    description: "Camilan singkong dengan cita rasa gurih.",
    variants: {
      Rasa: ["Original", "Keju"],
      Kemasan: ["Kecil", "Besar"]
    }
  },
  {
    id: 14,
    name: "Kerupuk Rambak",
    category: "Makanan",
    price: 27000,
    image: "img/kerupuk-rambak.jpg",
    tag: "Traditional Snack",
    description: "Kerupuk tradisional dengan tekstur renyah.",
    variants: {
      Rasa: ["Original"],
      Kemasan: ["Kecil", "Besar"]
    }
  },
  {
    id: 15,
    name: "Kopi Bubuk Lokal",
    category: "Minuman",
    price: 40000,
    image: "img/kopi-lokal.jpg",
    tag: "Local Coffee",
    description: "Kopi bubuk lokal untuk menemani waktu santai.",
    variants: {
      Jenis: ["Robusta", "Arabika"],
      Kemasan: ["100 gram", "250 gram"]
    }
  },
  {
    id: 16,
    name: "Wedang Uwuh",
    category: "Minuman",
    price: 18000,
    image: "img/wedang-uwuh.jpg",
    tag: "Traditional Drink",
    description: "Minuman rempah tradisional dengan aroma khas.",
    variants: {
      Kemasan: ["Satuan", "Paket"]
    }
  }
];
