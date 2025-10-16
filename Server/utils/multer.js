const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "barber_app", // cloudinary folder
    allowed_formats: ["jpg", "png", "jpeg", "webp","avif"],
  },
});

const upload = multer({ storage });

module.exports = upload;
