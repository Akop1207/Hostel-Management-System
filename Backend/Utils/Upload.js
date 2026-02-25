const cloudinary = require("./Cloudinary");

const uploadImage = async (file) => {
    try {
        const result = await cloudinary.uploader.upload(file, {
            folder: "HMS",
            use_filename: true,
            unique_filename: false,
        });

        return result.secure_url;
    } catch (error) {
        console.error("Cloudinary Upload Error:", error);
        throw new Error("Image upload failed");
    }
};

module.exports = { uploadImage };