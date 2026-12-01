const storeTitle = document.getElementById("storeTitle")
const themeBtn = document.getElementById("themeBtn")
const cartCount = document.getElementById("cartCount")
const searchInput = document.getElementById("searchInput")
const productCards = document.getElementsByClassName("product-card")
const navigationItems = document.getElementsByTagName("li")
const welcomeText = document.querySelector(".hero h2")
const addCartButtons = document.querySelectorAll(".addCart")

let darkmode= false;
themeBtn.addEventListener("click", function(){
    darkmode = !darkmode;
    document.body.classList.toggle("dark");
    if (darkmode){
        themeBtn.textContent = "Light Mode";
        welcomeText.textContent = "Welcome To Cartwheel - Dark Mode";
    }
    else {
        themeBtn.textContent = "Dark Mode";
        welcomeText.textContent = "Welcome To Cartwheel"
    }
})

const searchMessage = document.getElementById("searchMessage")

searchInput.addEventListener("input", function(){
    let searchText = searchInput.value.toLowerCase();
    let found = 0;

    for (let i = 0; i < productCards.length; i++){
        let productName = productCards[i].getElementsByTagName("h3")[0].textContent.toLowerCase();

        if (productName.includes(searchText)){
            productCards[i].style.display = "block";
            found++;
        }
        else {
            productCards[i].style.display = "none";
        }
    }

    if (searchText === ""){
        searchMessage.textContent = "";
    }
    else if (found === 0){
        searchMessage.textContent = "No products found";
    }
    else {
        searchMessage.textContent = found + " product(s) found";
    }
})


// Add to Cart
let cartItems = [];

for (let i = 0; i < addCartButtons.length; i++){
    addCartButtons[i].addEventListener("click", function(){
        let productName = productCards[i].getElementsByTagName("h3")[0].textContent;
        cartItems.push(productName);
        cartCount.textContent = cartItems.length;
        addCartButtons[i].textContent = "Added!";
        setTimeout(function(){
            addCartButtons[i].textContent = "Add to Cart";
        }, 1000);
    })
}

// Cart button
const cartBtn = document.getElementById("cartBtn")

cartBtn.addEventListener("click", function(){
    if (cartItems.length === 0){
        alert("Your cart is empty.");
    }
    else {
        alert("Items in your cart:\n" + cartItems.join("\n"));
    }
})

// Show / Hide Menu
const menuBtn = document.getElementById("menuBtn")
const menuItems = document.getElementById("menuItems")

menuBtn.addEventListener("click", function(){
    if (menuItems.style.display === "block"){
        menuItems.style.display = "none";
        menuBtn.textContent = "+ Show Menu";
    }
    else {
        menuItems.style.display = "block";
        menuBtn.textContent = "- Hide Menu";
    }
})

// Navigation and menu items change the store title
for (let i = 0; i < navigationItems.length; i++){
    navigationItems[i].style.cursor = "pointer";
    navigationItems[i].addEventListener("click", function(){
        storeTitle.textContent = "Cartwheel - " + navigationItems[i].textContent.trim();
    })
}

// Highlight product card on hover
for (let i = 0; i < productCards.length; i++){
    productCards[i].addEventListener("mouseover", function(){
        productCards[i].classList.add("highlight");
    })
    productCards[i].addEventListener("mouseout", function(){
        productCards[i].classList.remove("highlight");
    })
}

// Image Preview
const imagePreview = document.getElementById("imagePreview")
const previewImage = document.getElementById("previewImage")
const closePreview = document.getElementById("closePreview")
const productImages = document.querySelectorAll(".product-card img")

for (let i = 0; i < productImages.length; i++){
    productImages[i].style.cursor = "pointer";
    productImages[i].addEventListener("click", function(){
        previewImage.src = productImages[i].src;
        previewImage.alt = productImages[i].alt;
        imagePreview.style.display = "flex";
    })
}

closePreview.addEventListener("click", function(){
    imagePreview.style.display = "none";
})

imagePreview.addEventListener("click", function(event){
    if (event.target === imagePreview){
        imagePreview.style.display = "none";
    }
})

// Feedback Form
const feedbackForm = document.getElementById("feedbackForm")
const formMessage = document.getElementById("formMessage")

feedbackForm.addEventListener("submit", function(event){
    event.preventDefault();
    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let category = document.getElementById("category").value;

    if (name === "" || email === "" || category === ""){
        formMessage.textContent = "Please fill in all the fields.";
        formMessage.style.color = "red";
    }
    else if (!email.includes("@") || !email.includes(".")){
        formMessage.textContent = "Please enter a valid email address.";
        formMessage.style.color = "red";
    }
    else {
        formMessage.textContent = "Thank you, " + name + "! Your feedback has been submitted.";
        formMessage.style.color = "green";
        feedbackForm.reset();
    }
})
