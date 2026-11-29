import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = "listings";
    let resource_type = "image";

    // Set folder based on field name
    if (file.fieldname === "parentImage") {
      folder = "parents";
    }

    // Detect PDF files
    if (file.mimetype === "application/pdf") {
      resource_type = "raw";
    }

    return {
      folder,
      resource_type,
      format: file.mimetype === "application/pdf" ? "pdf" : undefined,
      public_id: Date.now() + "-" + file.originalname.replace(/\s/g, "_"),
    };
  },
});

const upload = multer({ storage });

export default upload;
