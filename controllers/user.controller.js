import Listing from "../models/listing.model.js";
import User from "../models/user.model.js";
import { errorHandler } from "../utils/error.js";
import bcryptjs from "bcryptjs";
import { IncomingForm } from "formidable";

// const cloudinary = require("../config/cloudinary");
import cloudinary from "../config/cloudinary.js";

export const test = (req, res) => {
  res.json({
    message: "Api Route is working!",
  });
};

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(401, "You can only update your own account!"));
  }

  try {
    const form = new IncomingForm({
      multiples: true,
      keepExtensions: true,
    });

    form.parse(req, async (err, fields, files) => {
      try {
        if (err) {
          return res.status(400).json({
            success: false,
            message: "Error parsing form data.",
          });
        }

        // Prepare update object
        const updateData = {};

        // Dynamically map text fields
        Object.keys(fields).forEach((key) => {
          if (fields[key]?.[0] !== undefined) {
            updateData[key] = fields[key][0];
          }
        });

        // Upload avatar if provided
        if (files.image) {
          const photo = Array.isArray(files.image)
            ? files.image[0]
            : files.image;

          const result = await cloudinary.uploader.upload(photo.filepath, {
            folder: "users",
            public_id:
              Date.now() + "_" + photo.originalFilename.split(" ").join("_"),
          });

          updateData.avatar = result.secure_url;
        }

        // Hash password only if provided
        if (updateData.password) {
          updateData.password = bcryptjs.hashSync(updateData.password, 10);
        }

        // Update user
        const updatedUser = await User.findByIdAndUpdate(
          req.params.id,
          {
            $set: updateData,
          },
          {
            new: true,
            runValidators: true,
          },
        ).select("-password");

        if (!updatedUser) {
          return res.status(404).json({
            success: false,
            message: "User not found!",
          });
        }

        return res.status(200).json(updatedUser);
      } catch (error) {
        next(error);
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser_Orig = async (req, res, next) => {
  if (req.user.id !== req.params.id)
    return next(errorHandler(401, "You can only update your own account!"));
  try {
    if (req.body.password) {
      req.body.password = bcryptjs.hashSync(req.body.password, 10);
    }
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          username: req.body.username,
          email: req.body.email,
          password: req.body.password,
          avatar: req.body.avatar,
        },
      },
      { new: true },
    );

    const { password, ...rest } = updatedUser._doc;
    res.status(200).json(rest);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  if (req.user.id !== req.params.id)
    return next(errorHandler(401, "You can only delete your own account!"));
  try {
    await User.findByIdAndDelete(req.params.id);
    res.clearCookie("access_token");
    res.status(200).json("User has been deleted!");
  } catch (error) {
    next(error);
  }
};

export const getUserListings = async (req, res, next) => {
  if (req.user.id === req.params.id) {
    try {
      const listings = await Listing.find({ userRef: req.params.id });
      res.status(200).json(listings);
    } catch (error) {}
  } else {
    return next(errorHandler(401, "You can only view own listings!"));
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(erroHandler(404, "User not found!"));
    const { password: pass, ...rest } = user.doc;
    res.status(200).json(rest);
  } catch (error) {
    next(error);
  }
};
