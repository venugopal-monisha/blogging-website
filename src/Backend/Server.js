const express = require("express");
const connectDB = require("./Connectdb");

const blogSchema = require("./BlogSchema");
const UserSchema = require("./UserSchema");

const app = express();
connectDB();
app.use(express.json());
//api to register user

app.post("/register", async (req, res) => {
  try {
    const {name, email, password, mobileNumber } = req.body;
    if (!name || !email || !password || !mobileNumber) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existingUser = await UserSchema.findOne({
      $or: [{ email }, { mobileNumber }]
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Email or mobile already exists" });
    }
    const lastUser = await UserSchema.findOne().sort({ userId: -1 });
    let newUserId = 101;
    if (lastUser && lastUser.userId) {
      newUserId = lastUser.userId + 1;
    }
    const user = await UserSchema.create({
      userId: newUserId,
      name,
      email,
      password,
      mobileNumber
    });
    res.status(201).json({
      message: "User registered successfully",
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});


//USER Login API
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    // Find user by email
    const user = await UserSchema.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email" });
    }
    // Compare password (plain text – demo purpose)
    if (user.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.status(200).json({
      message: "Login successful",
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE USER DETAILS USING USERID
app.put("/update-user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, mobileNumber } = req.body;

    if (!name || !email || !mobileNumber) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updatedUser = await UserSchema.findOneAndUpdate(
      { userId: Number(userId) },
      { name, email, mobileNumber },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE USER USING USERID
app.delete("/delete-user/:userId", async (req, res) => {
  try {
    // 1️⃣ Get userId from URL
    const { userId } = req.params;

    // 2️⃣ Find and delete user
    const deletedUser = await UserSchema.findOneAndDelete({
      userId: Number(userId)
    });

    // 3️⃣ If user not found
    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 4️⃣ Success response
    res.status(200).json({
      message: "User deleted successfully",
      deletedUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});

// CHANGE PASSWORD USING USERID
app.put("/change-password/:userId", async (req, res) => {
  try {
    // 1️⃣ Get userId from URL
    const { userId } = req.params;

    // 2️⃣ Get passwords from body
    const { oldPassword, newPassword } = req.body;

    // 3️⃣ Validation
    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "Old password and new password are required"
      });
    }

    // 4️⃣ Find user by userId
    const user = await UserSchema.findOne({
      userId: Number(userId)
    });

    // 5️⃣ User not found
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 6️⃣ Check old password
    if (user.password !== oldPassword) {
      return res.status(401).json({
        message: "Old password is incorrect"
      });
    }

    // 7️⃣ Update password
    user.password = newPassword;
    await user.save();

    // 8️⃣ Success response
    res.status(200).json({
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});

// LOGOUT API (Simple)
app.post("/logout", (req, res) => {
  try {
    res.status(200).json({
      message: "Logout successful"
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
});

// GET USER DETAILS USING USERID
app.get("/get-user/:userId", async (req, res) => {
  try {
    // 1️⃣ Get userId from URL
    const { userId } = req.params;

    // 2️⃣ Find user in DB
    const user = await UserSchema.findOne({
      userId: Number(userId)
    });

    // 3️⃣ If user not found
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // 4️⃣ Success response
    res.status(200).json({
      message: "User details fetched successfully",
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});

// CREATE BLOG USING BLOGID
app.post("/create-blog", async (req, res) => {
  try {
    // 1️⃣ Get data from body
    const { userId, title, content, category } = req.body;

    // 2️⃣ Validation
    if (!userId || !title || !content || !category) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // 3️⃣ Check last blogId
    const lastBlog = await blogSchema.findOne().sort({ blogId: -1 });

    let newBlogId = 1;
    if (lastBlog && lastBlog.blogId) {
      newBlogId = lastBlog.blogId + 1;
    }

    // 4️⃣ Create blog
    const blog = await blogSchema.create({
      blogId: newBlogId,
      userId: Number(userId),
      title,
      content,
      category
      // status will be "Draft" by default
    });

    // 5️⃣ Response
    res.status(201).json({
      message: "Blog created successfully",
      blog
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});
// UPDATE BLOG USING BLOGID
app.put("/update-blog/:blogId", async (req, res) => {
  try {
    // 1️⃣ Get blogId from URL
    const { blogId } = req.params;

    // 2️⃣ Get fields from body
    const { title, content, category, status } = req.body;

    // 3️⃣ Validation (at least one field required)
    if (!title && !content && !category && !status) {
      return res.status(400).json({
        message: "At least one field is required to update"
      });
    }

    // 4️⃣ Update blog
    const updatedBlog = await blogSchema.findOneAndUpdate(
      { blogId: Number(blogId) },
      {
        ...(title && { title }),
        ...(content && { content }),
        ...(category && { category }),
        ...(status && { status })
      },
      { new: true }
    );

    // 5️⃣ Blog not found
    if (!updatedBlog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    // 6️⃣ Success response
    res.status(200).json({
      message: "Blog updated successfully",
      blog: updatedBlog
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});

// DELETE BLOG USING BLOGID
app.delete("/delete-blog/:blogId", async (req, res) => {
  try {
    // 1️⃣ Get blogId from URL
    const { blogId } = req.params;

    // 2️⃣ Find and delete blog
    const deletedBlog = await blogSchema.findOneAndDelete({
      blogId: Number(blogId)
    });

    // 3️⃣ Blog not found
    if (!deletedBlog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    // 4️⃣ Success response
    res.status(200).json({
      message: "Blog deleted successfully",
      blog: deletedBlog
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});

// SEARCH BLOG USING BLOGID
app.get("/get-blog/:blogId", async (req, res) => {
  try {
    // 1️⃣ Get blogId from URL
    const { blogId } = req.params;

    // 2️⃣ Find blog
    const blog = await blogSchema.findOne({
      blogId: Number(blogId)
    });

    // 3️⃣ Blog not found
    if (!blog) {
      return res.status(404).json({
        message: "Blog not found"
      });
    }

    // 4️⃣ Success response
    res.status(200).json({
      message: "Blog fetched successfully",
      blog
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});


app.listen(5000, () => {
  console.log("Server running on port 5000");
});