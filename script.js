// Mahsulotlar ro‘yxati sahifasidagi asosiy containerni olish
const ProductContainer = document.querySelector('.product-list')

// Product detail sahifasi mavjudligini tekshirish
const isProductDetailPage = document.querySelector('.product-details')

// Savatcha (cart) sahifasi mavjudligini tekshirish
const isCartPage = document.querySelector('.cart')

// Sahifa turiga qarab mos funksiyani ishga tushirish
if (ProductContainer) {
    displayProduct()  // Mahsulotlar ro‘yxatini chiqarish
} else if (isProductDetailPage) {
    displayProductDetail()  // Tanlangan mahsulot detail sahifasini chiqarish
} else if (isCartPage) {
    displayCart()  // Savatcha sahifasini chiqarish
}

// Mahsulotlar ro‘yxatini ekranga chiqarish funksiyasi
function displayProduct() {

    // Agar products massiv emas bo‘lsa, funksiyani to‘xtatish
    if (!Array.isArray(products)) return

    // Har bir mahsulot uchun karta yaratish va ekranga chiqarish
    products.forEach((product) => { //+++

        const productCart = document.createElement('div')  // Yangi div yaratish
        productCart.classList.add('product-cart')

        // Mahsulot rasmi, nomi va narxini kartaga qo‘yish //+++
        productCart.innerHTML = ` 
            <div class="img-box">
                <img src="${product.colors?.[0]?.mainImage || 'default.jpg'}" alt="">
            </div>
            <h2 class="title">${product.title}</h2>
            <span class="price">${product.price}</span>
        `

        // Kartani asosiy containerga qo‘shish
        ProductContainer.appendChild(productCart)

        // Mahsulot rasmi bosilganda detail sahifaga o‘tish
        const imgBox = productCart.querySelector('.img-box')
        imgBox.addEventListener('click', () => {
            sessionStorage.setItem('selectedProduct', JSON.stringify(product))
            window.location.href = 'product-detail.html'
        })
    })
}

// Mahsulot detail sahifasini chiqarish funksiyasi
function displayProductDetail() {

    // Tanlangan mahsulotni sessionStorage dan olish
    const productData = JSON.parse(sessionStorage.getItem('selectedProduct'))

    // Sahifadagi HTML elementlarni olish
    const titleEl = document.querySelector('.title')
    const priseEl = document.querySelector('.price')
    const discriptionEl = document.querySelector('.description')
    const mainimageContainer = document.querySelector('.main-img')
    const colorcontainer = document.querySelector('.color-option')
    const tumbailContainer = document.querySelector('.thumbnail-list')
    const sizecontainer = document.querySelector('.size-option')
    const addtocartbtn = document.querySelector('#add-cart-btn')

    // Boshlang‘ich rang va razmerni tanlash
    let sellectColor = productData.colors[0]
    let sellectSize = sellectColor.sizes[0]

    // Rang yoki rasm o‘zgarganda mahsulot ko‘rinishini yangilash
    function updateproductdisplay(colorData) {

        // Agar eski razmer mavjud bo‘lmasa, birinchi razmerni tanlash
        if (!colorData.sizes.includes(sellectSize)) {
            sellectSize = colorData.sizes[0]
        }

        // Asosiy rasmni yangilash
        mainimageContainer.innerHTML = `<img src="${colorData.mainImage}" alt="">`

        // Thumbnail rasmlarni tozalash
        tumbailContainer.innerHTML = ''

        // Asosiy rasm va qo‘shimcha rasmlardan thumbnail yaratish
        const Alltubnaill = [colorData.mainImage].concat(colorData.thumbnails.slice(0, 3))

        // Thumbnail rasmlarni chiqarish
        Alltubnaill.forEach((thumb) => {
            const img = document.createElement('img')
            img.src = thumb
            tumbailContainer.appendChild(img)

            // Thumbnail bosilganda asosiy rasmni o‘zgartirish
            img.addEventListener('click', () => {
                mainimageContainer.innerHTML = `<img src="${thumb}" alt="">`
            })
        })

        // Rang variantlarini chiqarish
        colorcontainer.innerHTML = ''
        productData.colors.forEach((color) => {
            const img = document.createElement('img')
            img.src = color.mainImage

            // Tanlangan rangni belgilash
            if (color.name === colorData.name) img.classList.add('sellected')

            colorcontainer.appendChild(img)

            // Rang tanlanganda mahsulot ko‘rinishini yangilash
            img.addEventListener('click', () => {
                sellectColor = color
                updateproductdisplay(color)
            })
        })

        // Razmer variantlarini chiqarish
        sizecontainer.innerHTML = ''
        colorData.sizes.forEach((size) => {
            const btn = document.createElement('button')
            btn.textContent = size
            sizecontainer.appendChild(btn)

            // Razmer tanlanganda uni aktiv qilish
            btn.addEventListener('click', () => {
                document.querySelectorAll('.size-option button')
                    .forEach(el => el.classList.remove('sellected'))

                btn.classList.add('sellected')
                sellectSize = size
            })
        })
    }

    // Mahsulot nomi, narxi va tavsifini chiqarish
    titleEl.textContent = productData.title
    priseEl.textContent = productData.price
    discriptionEl.textContent = productData.description

    // Boshlang‘ich rangni chiqarish
    updateproductdisplay(sellectColor)

    // Savatchaga qo‘shish tugmasi bosilganda mahsulotni cart ga qo‘shish
    addtocartbtn.addEventListener('click', () => {
        addtocartbtnF(productData, sellectColor, sellectSize)
    })
}

// Tanlangan mahsulotni savatchaga qo‘shish funksiyasi
function addtocartbtnF(product, color, size) {

    // Cart ma’lumotlarini sessionStorage dan olish
    let cart = JSON.parse(sessionStorage.getItem('cart')) || []

    // Mahsulot oldin qo‘shilganini tekshirish
    const exitingItem = cart.find(
        item => item.id === product.id &&
            item.color === color.name &&
            item.size === size
    )

    // Agar mavjud bo‘lsa sonini oshirish, aks holda yangi mahsulot qo‘shish
    if (exitingItem) {
        exitingItem.quantity += 1
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: color.mainImage,
            color: color.name,
            size: size,
            quantity: 1
        })
    }

    // Yangilangan cart ni saqlash
    sessionStorage.setItem('cart', JSON.stringify(cart))

    // Cart icon ustidagi mahsulot sonini yangilash
    updatecartbadge()
}

// Savatcha sahifasini chiqarish funksiyasi
function displayCart() {

    // Cart ma’lumotlarini olish
    const cart = JSON.parse(sessionStorage.getItem('cart')) || []

    // Cart sahifadagi elementlarni olish
    const cartItemsContainer = document.querySelector('.cart-items')
    const subtitleEl = document.querySelector('.subtitle')
    const GratTotal = document.querySelector('.grand-total')

    // Cartni tozalash
    cartItemsContainer.innerHTML = ''

    // Agar cart bo‘sh bo‘lsa xabar chiqarish
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p>Savatcha bo‘sh.</p>`
        subtitleEl.textContent = '$0'
        GratTotal.textContent = '$0'
        return
    }

    // Umumiy summani hisoblash
    let subtitle = 0
    cart.forEach((item, index) => {
        const itemTotal = parseFloat(item.price.replace('$', '')) * item.quantity
        subtitle += itemTotal

        // Savatcha mahsulot kartasini yaratish
        const cartItem = document.createElement('div')
        cartItem.classList.add('cart-item')
        cartItem.innerHTML = `
            <div class="product">
                <img src="${item.image}">
                <div class="item-detail">
                    <p>${item.title}</p>
                    <div class="size-color-box">
                        <span class="size">${item.size}</span>
                        <span class="color">${item.color}</span>
                    </div>
                </div>
            </div>
            <span class="price">${item.price}</span>
            <div class="quantity">
                <input type="number" value="${item.quantity}" min="1" data-index="${index}">
            </div>
            <span class="total-price">${itemTotal}</span>
            <button class="remove">
                <i class="fa-solid fa-xmark" data-index="${index}"></i>
            </button>
        `
        cartItemsContainer.appendChild(cartItem)
    })

    // Subtotal va umumiy summani chiqarish
    subtitleEl.textContent = `$${subtitle.toFixed(2)}`
    GratTotal.textContent = `$${subtitle.toFixed(2)}`

    // O‘chirish va quantity o‘zgartirish funksiyalarini ishga tushirish
    removeCart()
    updpdateCartQuantity()
}

// Savatchadan mahsulotni o‘chirish funksiyasi
function removeCart() {
    document.querySelectorAll('.remove').forEach((button) => {
        button.addEventListener('click', function () {

            let cart = JSON.parse(sessionStorage.getItem('cart')) || []
            const index = this.getAttribute('data-index')

            // Mahsulotni cart dan o‘chirish
            cart.splice(index, 1)
            sessionStorage.setItem('cart', JSON.stringify(cart))

            // Savatchani qayta chizish va badge ni yangilash
            displayCart()
            updatecartbadge()
        })
    })
}

// Savatchadagi mahsulot sonini o‘zgartirish funksiyasi
function updpdateCartQuantity() {
    document.querySelectorAll('.quantity input').forEach((input) => {
        input.addEventListener('change', function () {
            let cart = JSON.parse(sessionStorage.getItem('cart')) || []
            const index = this.getAttribute('data-index')

            // Mahsulot sonini yangilash
            cart[index].quantity = parseInt(this.value)
            sessionStorage.setItem('cart', JSON.stringify(cart))

            displayCart()
            updatecartbadge()
        })
    })
}

// Savatcha belgisi ustidagi mahsulotlar sonini yangilash
function updatecartbadge() {
    let cart = JSON.parse(sessionStorage.getItem('cart')) || []
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
    const count = document.querySelector('.cart-item-count')
    if (!count) return

    if (cartCount > 0) {
        count.textContent = cartCount
        count.style.display = 'block'
    } else {
        count.style.display = 'none'
    }
}

// Sahifa yuklanganda cart badge ni yangilash
updatecartbadge()
