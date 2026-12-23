/*
 * YOUR SHOP: edit this file.
 *   name      shop name shown on the page
 *   whatsapp  number orders go to: country code + number, digits only
 *   currency  the currency of your prices (NGN = naira)
 *   products  one line per product. "sku" is your own short code for the
 *             product and must be different for each one. "image" is a link
 *             to a photo (https://...) or a file in this folder such as
 *             "images/rice.jpg". Leave it "" for no photo.
 *
 * When a shopper opens a product, the site reports it to Dasenter
 * (Dasenter.trackProduct). It then shows in Dasenter under Products >
 * "Detected from your website" for you to confirm. Once confirmed, the price
 * and stock you set in Dasenter are shown here instead of the ones below.
 */
window.SHOP = {
  name: "My Store",
  whatsapp: "2348000000000",
  currency: "NGN",
  products: [
    { sku: "JOLLOF-01", name: "Jollof Rice and Chicken", price: 3500, image: "" },
    { sku: "FRIED-01", name: "Fried Rice and Turkey", price: 4500, image: "" },
    { sku: "ASUN-01", name: "Asun Rice", price: 4000, image: "" },
    { sku: "PLANTAIN-01", name: "Fish and Plantain", price: 3000, image: "" },
    { sku: "SMALLCHOPS-01", name: "Small Chops Pack", price: 2500, image: "" },
    { sku: "DRINK-01", name: "Chilled Zobo (50cl)", price: 800, image: "" }
  ]
};
