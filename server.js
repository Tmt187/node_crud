
const express = require("express");
const app = express();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const db = require("./db/database.js");
const bcrypt = require('bcrypt');
const saltrounds = 10;
const { body, validationResult, query } = require("express-validator");
const { error } = require("console");
const e = require("express");
const session = require('express-session');

//middleware
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));


///session
app.use(session({
    secret: 'secret-key', //for secuty
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 //24 hr session keep 
    }
}));


//used res.local for render of the session in all pages
app.use((req, res, next) => {
    res.locals.isLoggedIn = req.session.isLoggedIn || false;
    res.locals.key = req.session.key || '';
    next();
});


//other constant
const PORT = 6013;
const storage = multer.diskStorage({
    destination: (res, file, cb) => {
        cb(null, './public/uploads/');
    },
    filename: (res, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 15
    }
})



///funntion to check is login or not fand for using as middleware
function loginornot(req, res, next) {
    if (req.session && req.session.isLoggedIn) {
        next();
    } else {
        // User is not logged in, redirect them to the login page or send an unauthorized response
        res.redirect('/login'); // Or res.status(401).send('Unauthorized');
    }
}


//function for hash password
async function haspasswordfunc(saltrounds, password) {
    const salt = await bcrypt.genSalt(saltrounds);
    const hash = await bcrypt.hash(password, salt);
    return hash;
}

// async function to check the email already exist
// LATER
// async function emailvali(email, cb) {
//     if (email) {
//         const query = 'SELECT * FROM nodeusers WHERE email=?';
//         const [row] = await db.execute(query, [email], (err, results) => {
//             if (err) return cb(err);
//             cb(null, results.length > 0);
//         });
//         return rows.length > 0;
//     } 
// }


// validation rules for paasing as  middleware
var validationrule = [
    body('first_name')
        .trim()
        .notEmpty().withMessage("first name can not be empty")
        .bail() // If first name is not empty then below cheack
        .isLength({ min: 2, max: 20 }).withMessage("first name lenth should be between(2 to 20)"),
    body('last_name')
        .trim()
        .notEmpty().withMessage("last name can not be empty")
        .bail()
        .isLength({ min: 2, max: 10 }).withMessage("last name lenth should be between(2 to 10)"),
    body('email')
        .trim()
        .notEmpty().withMessage("email can not be empty")
        .bail()
        .isEmail().withMessage('Invalid email address')
        .bail()
        .custom((value) => {
            return new Promise((resolve, reject) => {
                db.execute(
                    'SELECT id FROM nodeusers WHERE email = ? LIMIT 1',
                    [value],
                    (err, rows) => {
                        if (err) return reject(new Error('Database error'));
                        if (rows && rows.length) return reject(new Error('Email already exists'));
                        resolve();
                    }
                );
            });
        }),
    body('password')
        .notEmpty().withMessage("password can not empty")
        .bail()
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('cpassword')
        .notEmpty().withMessage("confirm password can not empty")
        .bail()
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('confirm password does not match with  password');
            }
            return true;
        }),
    body('file'),
    body('state')
        .custom((value, { req }) => {
            if (value == "na") {
                throw new Error('Please select your state');
            }
            return true;
        }), ,
    body('gender')
        .notEmpty().withMessage('Gender can not be empty'),
    body('language')
        .notEmpty().withMessage('Select atleast one Language'),
    body('address')
        .isLength({ min: 10 }).withMessage("Invalid Address"),

];

var validationruleforeditform = [
    body('first_name')
        .trim()
        .notEmpty().withMessage("first name can not be empty")
        .bail() // If first name is not empty then below cheack
        .isLength({ min: 2, max: 20 }).withMessage("first name lenth should be between(2 to 20)"),
    body('last_name')
        .trim()
        .notEmpty().withMessage("last name can not be empty")
        .bail()
        .isLength({ min: 2, max: 10 }).withMessage("last name lenth should be between(2 to 10)"),
    body('email')
        .trim()
        .notEmpty().withMessage("email can not be empty")
        .bail()
        .isEmail().withMessage('Invalid email address')
        .bail()
        .custom((value, { req }) => {
            const id = req.params.id || req.body.id;
            return new Promise((resolve, reject) => {
                db.execute(
                    'SELECT id FROM nodeusers WHERE email = ? AND id <>? LIMIT 1',
                    [value, id],
                    (err, rows) => {
                        if (err) return reject(new Error('Database error'));
                        if (rows && rows.length) return reject(new Error('Email already exists'));
                        resolve();
                    }
                );
            });
        }),
    body('password')
        .optional({ checkFalsy: true })
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('cpassword')
        .optional({ checkFalsy: true })
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('confirm password does not match with  password');
            }
            return true;
        }),
    body('state')
        .custom((value, { req }) => {
            if (value == "na") {
                throw new Error('Please select your state');
            }
            return true;
        }), ,
    body('gender')
        .notEmpty().withMessage('Gender can not be empty'),
    body('language')
        .notEmpty().withMessage('Select atleast one Language'),
    body('address')
        .isLength({ min: 10 }).withMessage("Invalid Address"),
];


var validationruleforlogin = [
    body('email')
        .trim()
        .notEmpty().withMessage("email can not be empty")
        .bail()
        .isEmail().withMessage('Invalid email address'),
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),

]

//validation rule for and then passing as middleware
var validationruleforimg = [

    body('file').custom((value, { req }) => {

        if (!req.file) {
            throw new Error('file is required');
        }
        return true;
    })
        .bail()
        .custom((value, { req }) => {

            const allowed = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowed.includes(req.file.mimetype)) {
                throw new Error('Only JPG, PNG , webp are allowed');
            }
            return true;
        })
        .custom((value, { req }) => {
            if (req.file.size > 4 * 1024 * 1024) {
                throw new Error('file must be <= 4MB');
            }
            return true;
        }),
]

//routes

app.get('/', (req, res) => {
    res.render("form", { errors: 0, message: [] });
    //note theere are diff way of writing this sql query like you can use promisse but i use here simple callback function with param

});

app.post('/', upload.single('file'), validationruleforimg, validationrule, (req, res) => { //upload.single is application based middleware
    // res.send(req.body);
    // res.send(req.file);
    console.log(req.body);
    console.log(req.file);
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        const password = req.body.password;
        const image = req.file.filename;
        // use desctruing instedn of writing in single by single
        const { first_name, last_name, email, state, gender, language, address } = req.body;
        const languagesstrin = language.join(",") || "";

        async function registerUser(userdata) {
            try {
                const hashedPassword = await haspasswordfunc(saltrounds, userdata.password);
                console.log("User data:", userdata);
                console.log("Hashed password:", hashedPassword);
                const qury = 'INSERT INTO nodeusers (fname,lname,email,pass,image,state,gender,language,address) VALUES (?,?,?,?,?,?,?,?,?)';
                db.execute(qury, [first_name, last_name, email, hashedPassword || '', image || '', state, gender || '', languagesstrin || '', address], (err) => {
                    if (err) {
                        console.error('error in query of insert', err);
                        return;
                    }
                    res.redirect("/show");
                });
            } catch (err) {
                console.error("error in registeruser:", err);
            }
        }
        registerUser({ first_name, last_name, email, password, image, state, gender, languagesstrin, address });

    } else {
        console.log(errors);
        console.log(errors.array());
        res.render("form", { errors: errors.array(), message: req.body });
    }
});

app.get('/show', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 2; //for later if req send a limit (avi 10 chale ga 10 wala)
    const offset = (page - 1) * limit;

    try {
        const sql = `SELECT * FROM nodeusers ORDER BY id ASC LIMIT ${limit} OFFSET ${offset}`;
        db.execute(sql, (err, rows) => {
            if (err) {
                console.error('error in query of offset limit', err);
                return res.status(500).send('DB error');
            }

            //for sending total pages can be made
            db.execute('SELECT COUNT(*) AS totalItems FROM nodeusers', (err, countrows) => {
                console.log(countrows);
                const totalitems = countrows[0].totalItems;
                console.log(totalitems);
                const totalPages = Math.ceil(totalitems / limit);
                console.log(totalPages);

                res.render("show", {
                    result: rows,
                    pagination: {
                        currentPage: page,
                        itemsPerPage: limit,
                        totalitems: totalitems,
                        totalPages: totalPages,
                        hasnextpage: page < totalPages,
                        haspreviouspage: page > 1,
                        limit,
                        offset
                    }
                });

                //sendign json for test
                // res.json({
                //     result: rows,
                //     pagination: {
                //         currentPage: page,
                //         itemsPerPage: limit,
                //         totalitems: totalitems,
                //         totalPages: totalPages,
                //         hasNextPage: page < totalPages,
                //         hasPreviousPage: page > 1
                //     }
                // });
            });
            // console.log(rows);
        });



    } catch (err) {
        console.log("erro in fetch data" + err);
    }


    //old one before pagination

    // db.execute('SELECT * FROM nodeusers', (err, result) => {
    //     if (err) {
    //         console.error('error in qury', err);
    //         return;
    //     }
    //     // res.render("show",{data:result});
    //     // or i we want to use sing short hand {result:result} -> {result}

    //     res.render("show", { result });
    // });


});


//here passes the loginornot
app.get('/edit/:id', loginornot, (req, res) => {
    const id = req.params.id;
    // console.log(id);
    const query = 'SELECT * FROM nodeusers WHERE id=?';
    db.execute(query, [id], (err, result) => {
        if (err) {
            console.error('error in query of select single', err);
            return;
        }
        res.render('edit', { errors: [], data: result });
    })
})


let isTrue = v => v === true || v === 'true' || v === 1 || v === '1';

var validationruleforimgofedit = [
    body('remove_image').optional().customSanitizer(isTrue),
    body('file')
        .if((value, { req }) => req.body.remove_image === true)
        .custom((value, { req }) => {
            if (!req.file) {
                throw new Error('image is required');
            }
            if (req.file) {
                const allowed = ['image/jpeg', 'image/png', 'image/webp'];
                if (!allowed.includes(req.file.mimetype)) {
                    throw new Error('Only JPG, PNG, WEBP are allowed');
                }
                if (req.file.size > 4 * 1024 * 1024) {
                    throw new Error('File must be <= 4MB');
                }
            }

            return true;
        })

];

app.post('/edit/:id', upload.single('file'), validationruleforeditform, validationruleforimgofedit, (req, res) => {
    const id = req.params.id;
    const { remove_image } = req.body;
    let oldImage = req.body.imagesrc || null;
    console.log(oldImage);
    let newImage = req.file ? req.file.filename : null;
    console.log(newImage);

    if (remove_image && oldImage && newImage) {
        const filepath = path.join('./public/uploads/', oldImage);
        fs.unlink(filepath, (err) => {
            if (err) console.error("Image delete error:", err);
        });
        oldImage = null;
    }

    // Image to save: new upload > old image > null
    const imageToSave = newImage || oldImage || null;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.render("edit", { errors: errors.array(), data: [req.body] });
    }
    const { first_name, last_name, email, state, gender, language, address, password } = req.body;
    const languagesstrin = Array.isArray(language) ? language.join(",") : "";
    (async function edituserdata() {

        try {
            let query, params;
            if (!password) {
                query = 'UPDATE nodeusers SET fname=?, lname=?, email=?, state=?, gender=?, language=?, address=?, image=? WHERE id=?';
                params = [first_name, last_name, email, state, gender || '', languagesstrin, address, imageToSave || '', id];
            } else {
                const hashedPassword = await haspasswordfunc(saltrounds, password);
                query = 'UPDATE nodeusers SET fname=?, lname=?, email=?, pass=?, state=?, gender=?, language=?, address=?, image=? WHERE id=?';
                params = [first_name, last_name, email, hashedPassword, state, gender || '', languagesstrin, address, imageToSave || '', id];
            }
            db.execute(query, params, (err) => {
                if (err) {
                    console.error('Error in query:', err);
                    return res.send("Database error");
                }
                res.redirect("/show");
            });
        } catch (err) {
            console.error("Update error:", err);
            res.send("Error updating user");
        }
    })();
});

//imge delete
const exec = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.execute(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows);
        });
    });

app.get('/delete/:id', loginornot, async (req, res) => {
    const userId = req.params.id;

    const rows = await exec(
        'SELECT image FROM nodeusers WHERE id = ?',
        [userId]
    );
    if (!rows || rows.length === 0) {
        return { error: "can fined image" };
    }

    const image = rows[0].image || '';
    // console.log(image);
    if (image) {
        const filepath = path.join('./public/uploads/', image);
        // console.log(filepath);
        try {
            await fs.promises.unlink(filepath);
        } catch (err) {
            console.log("error in deleting image" + err);
        }
    }

    db.execute('DELETE FROM nodeusers WHERE id = ?', [userId], (err, result) => {
        if (err) {
            console.error('Error deleting record:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Record not found' });
        }
        if (req.session.uid == userId) {
            req.session.destroy(err => {
                if (err) {
                    console.error('Error destroying session:', err);
                    return res.status(500).send('Failed to logout'); //
                } 
                return;
            });
        }
        return res.redirect("/show");
    });
});



app.get('/login', (req, res) => {
    res.render("login", { customerror: 0, errors: 0 });
})
app.post('/login', validationruleforlogin, (req, res) => {
    // res.send(req.body);
    const email = (req.body.email || '').trim();
    const password = req.body.password || '';
    const errors = validationResult(req);
    const query = 'SELECT * FROM nodeusers WHERE email=?';

    if (errors.isEmpty()) {
        db.execute(query, [email], (err, result) => {
            if (err) {
                console.error('error in query of select single', err);
                return;
            }

            //    res.send(result);
            if (result.length == 1) {
                const user = result[0];
                // Use the correct column for the stored bcrypt hash
                const hash = user.password || user.pass;

                if (!hash) {
                    console.error('No password hash found for user', user.id);
                    return res.status(500).render('login', { customerror: 'Server error', errors: 0 });
                }
                console.log(hash);
                console.log(password);
                // res.send(result);
                bcrypt.compare(password, hash, (bcryptErr, isMatch) => {
                    if (bcryptErr) {
                        console.log("error in password match " + bcryptErr);
                    }
                    if (!isMatch) {
                        res.render('login', { customerror: 'Invalid email or password', errors: 0 });
                    } else {
                        // res.send(result);
                        // console.log("firest name from db"+result[0].fname);
                        req.session.isLoggedIn = true;
                        req.session.key = result[0].fname;
                        const userId = result[0].id;
                        console.log(userId);
                        req.session.uid = userId;
                        req.session.save(() => res.redirect('/show'));
                    }
                    // return res.send(isMatch);//for chek login if get true

                });
            } else {
                res.render('login', { customerror: "email not registered", errors: 0 });
            }
        })
    } else {
        res.render('login', { errors: errors.array(), customerror: 0 });
    }


})



app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Error destroying session:', err);
            return res.status(500).send('Failed to logout'); //
        } else {
            res.redirect('/login');
        }
    });
});

// test session
// app.get('/setsession',(req, res)=>{
//     req.session.key="dhjj";
//    res.send(`<h1>set</h1>`);

// })


app.get('/session', (req, res) => {
    if (req.session.uid) {
        res.send(`<h1>${req.session.uid}</h1>`);
    }
})

app.listen(PORT, () => {
    console.log(`Server running on http://stack.brstdev.com:${PORT}`);

});