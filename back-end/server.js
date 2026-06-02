const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: 'hrms_secret_key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 3600000, // 1 hour
        httpOnly: true
    }
}));

// MySQL Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',  // XAMPP default password is empty
    database: 'HRMS',
    port: 3306
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// ============= DATABASE SCHEMA CREATION =============
const createTables = async () => {
    // Create Department table
    const createDepartment = `
        CREATE TABLE IF NOT EXISTS Department (
            DepartmentID INT PRIMARY KEY AUTO_INCREMENT,
            DepartName VARCHAR(100) NOT NULL UNIQUE
        )
    `;

    // Create Position table (with backticks to escape reserved keyword)
    const createPosition = `
        CREATE TABLE IF NOT EXISTS \`Position\` (
            PositionID INT PRIMARY KEY AUTO_INCREMENT,
            PosName VARCHAR(100) NOT NULL,
            RequiredQualification VARCHAR(200)
        )
    `;

    // Create Users table
    const createUsers = `
        CREATE TABLE IF NOT EXISTS Users (
            UserID INT PRIMARY KEY AUTO_INCREMENT,
            UserName VARCHAR(50) NOT NULL UNIQUE,
            Password VARCHAR(255) NOT NULL
        )
    `;

    // Create Employee table with Foreign Keys (using backticks for Position)
    const createEmployee = `
        CREATE TABLE IF NOT EXISTS Employee (
            EmployeeID INT PRIMARY KEY AUTO_INCREMENT,
            EmpFirstName VARCHAR(50) NOT NULL,
            EmpLastName VARCHAR(50) NOT NULL,
            EmpGender ENUM('Male', 'Female', 'Other') NOT NULL,
            EmpDateOfBirth DATE NOT NULL,
            EmpEmail VARCHAR(100) NOT NULL UNIQUE,
            EmpTelephone VARCHAR(20) NOT NULL,
            EmpAddress TEXT,
            EmpHireDate DATE NOT NULL,
            EmpStatus ENUM('on leave', 'left', 'blacklisted', 'deceased', 'on mission') DEFAULT 'on leave',
            DepartmentID INT,
            PositionID INT,
            UserID INT,
            FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID) ON DELETE SET NULL,
            FOREIGN KEY (PositionID) REFERENCES \`Position\`(PositionID) ON DELETE SET NULL,
            FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE SET NULL
        )
    `;

    try {
        await new Promise((resolve, reject) => {
            db.query(createDepartment, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        console.log('Department table created/verified');

        await new Promise((resolve, reject) => {
            db.query(createPosition, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        console.log('Position table created/verified');

        await new Promise((resolve, reject) => {
            db.query(createUsers, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        console.log('Users table created/verified');

        await new Promise((resolve, reject) => {
            db.query(createEmployee, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
        console.log('Employee table created/verified');

        // Insert default admin user if not exists
        const checkAdmin = await new Promise((resolve) => {
            db.query('SELECT * FROM Users WHERE UserName = ?', ['admin'], (err, results) => {
                if (err) resolve(false);
                else resolve(results.length > 0);
            });
        });

        if (!checkAdmin) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await new Promise((resolve, reject) => {
                db.query('INSERT INTO Users (UserName, Password) VALUES (?, ?)', ['admin', hashedPassword], (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
            console.log('Default admin user created (username: admin, password: admin123)');
        }

        // Insert sample departments if empty
        const deptCheck = await new Promise((resolve) => {
            db.query('SELECT COUNT(*) as count FROM Department', (err, results) => {
                if (err) resolve(0);
                else resolve(results[0].count);
            });
        });

        if (deptCheck === 0) {
            const departments = ['Human Resources', 'IT Department', 'Sales', 'Finance', 'Operations', 'Marketing', 'Customer Service'];
            for (const dept of departments) {
                await new Promise((resolve, reject) => {
                    db.query('INSERT INTO Department (DepartName) VALUES (?)', [dept], (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                });
            }
            console.log('Sample departments inserted');
        }

        // Insert sample positions if empty
        const posCheck = await new Promise((resolve) => {
            db.query('SELECT COUNT(*) as count FROM `Position`', (err, results) => {
                if (err) resolve(0);
                else resolve(results[0].count);
            });
        });

        if (posCheck === 0) {
            const positions = [
                ['Software Developer', "Bachelor's in Computer Science + 2 years experience"],
                ['HR Manager', 'MBA in Human Resources'],
                ['Sales Executive', "Bachelor's in Marketing"],
                ['Accountant', 'CPA certification'],
                ['System Administrator', "Bachelor's in IT + certifications"],
                ['Project Manager', 'PMP Certification + 5 years experience'],
                ['UI/UX Designer', 'Portfolio + Design degree']
            ];
            for (const [posName, qual] of positions) {
                await new Promise((resolve, reject) => {
                    db.query('INSERT INTO `Position` (PosName, RequiredQualification) VALUES (?, ?)', [posName, qual], (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                });
            }
            console.log('Sample positions inserted');
        }

    } catch (err) {
        console.error('Error creating tables:', err);
    }
};

// Call createTables after connection
setTimeout(() => {
    createTables();
}, 1000);

// ============= AUTHENTICATION MIDDLEWARE =============
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized access' });
    }
};

// ============= API ENDPOINTS =============

// ----- LOGIN ENDPOINT -----
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    db.query('SELECT * FROM Users WHERE UserName = ?', [username], async (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const user = results[0];
        
        let isValid = false;
        // Check if password is bcrypt hashed (length 60) or plain text
        if (user.Password && user.Password.length === 60) {
            isValid = await bcrypt.compare(password, user.Password);
        } else {
            isValid = (password === user.Password);
        }
        
        if (isValid) {
            req.session.user = {
                id: user.UserID,
                username: user.UserName
            };
            res.json({ message: 'Login successful', user: req.session.user });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    });
});

// ----- LOGOUT ENDPOINT -----
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out successfully' });
});

// ----- CHECK SESSION -----
app.get('/api/check-session', (req, res) => {
    if (req.session.user) {
        res.json({ authenticated: true, user: req.session.user });
    } else {
        res.json({ authenticated: false });
    }
});

// ============= CRUD OPERATIONS =============

// ----- DEPARTMENT CRUD -----
app.get('/api/departments', isAuthenticated, (req, res) => {
    db.query('SELECT * FROM Department', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/departments', isAuthenticated, (req, res) => {
    const { DepartName } = req.body;
    db.query('INSERT INTO Department (DepartName) VALUES (?)', [DepartName], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: result.insertId, message: 'Department created' });
    });
});

app.put('/api/departments/:id', isAuthenticated, (req, res) => {
    const { DepartName } = req.body;
    db.query('UPDATE Department SET DepartName = ? WHERE DepartmentID = ?', [DepartName, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Department updated' });
    });
});

app.delete('/api/departments/:id', isAuthenticated, (req, res) => {
    db.query('DELETE FROM Department WHERE DepartmentID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Department deleted' });
    });
});

// ----- POSITION CRUD (with backticks) -----
app.get('/api/positions', isAuthenticated, (req, res) => {
    db.query('SELECT * FROM `Position`', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/positions', isAuthenticated, (req, res) => {
    const { PosName, RequiredQualification } = req.body;
    db.query('INSERT INTO `Position` (PosName, RequiredQualification) VALUES (?, ?)', 
        [PosName, RequiredQualification], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: result.insertId, message: 'Position created' });
    });
});

app.put('/api/positions/:id', isAuthenticated, (req, res) => {
    const { PosName, RequiredQualification } = req.body;
    db.query('UPDATE `Position` SET PosName = ?, RequiredQualification = ? WHERE PositionID = ?', 
        [PosName, RequiredQualification, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Position updated' });
    });
});

app.delete('/api/positions/:id', isAuthenticated, (req, res) => {
    db.query('DELETE FROM `Position` WHERE PositionID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Position deleted' });
    });
});

// ----- EMPLOYEE CRUD with JOIN for report -----
app.get('/api/employees', isAuthenticated, (req, res) => {
    const query = `
        SELECT e.*, d.DepartName, p.PosName, p.RequiredQualification, u.UserName
        FROM Employee e
        LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
        LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
        LEFT JOIN Users u ON e.UserID = u.UserID
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/employees', isAuthenticated, async (req, res) => {
    const { 
        EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, 
        EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, 
        EmpStatus, DepartmentID, PositionID, UserName, Password 
    } = req.body;
    
    // Check for duplicate email
    db.query('SELECT * FROM Employee WHERE EmpEmail = ?', [EmpEmail], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        let userID = null;
        if (UserName && Password) {
            const hashedPassword = await bcrypt.hash(Password, 10);
            db.query('INSERT INTO Users (UserName, Password) VALUES (?, ?)', 
                [UserName, hashedPassword], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                userID = result.insertId;
                
                // Insert employee after user creation
                insertEmployee();
            });
        } else {
            insertEmployee();
        }
        
        function insertEmployee() {
            db.query(`INSERT INTO Employee 
                (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, 
                 EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID, UserID)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, 
                 EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID, userID],
                (err, result) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ id: result.insertId, message: 'Employee created' });
                });
        }
    });
});

app.put('/api/employees/:id', isAuthenticated, (req, res) => {
    const { EmployeeID, ...updates } = req.body;
    const fields = [];
    const values = [];
    
    Object.keys(updates).forEach(key => {
        if (updates[key] !== undefined && key !== 'EmployeeID') {
            fields.push(`${key} = ?`);
            values.push(updates[key]);
        }
    });
    
    if (fields.length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
    }
    
    values.push(req.params.id);
    const query = `UPDATE Employee SET ${fields.join(', ')} WHERE EmployeeID = ?`;
    
    db.query(query, values, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Employee updated' });
    });
});

app.delete('/api/employees/:id', isAuthenticated, (req, res) => {
    db.query('DELETE FROM Employee WHERE EmployeeID = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Employee deleted' });
    });
});

// ----- EMPLOYEE STATUS REPORT (Employees on leave by department) -----
app.get('/api/report/employees-on-leave', isAuthenticated, (req, res) => {
    const query = `
        SELECT d.DepartName, 
               e.EmployeeID, e.EmpFirstName, e.EmpLastName, 
               e.EmpEmail, e.EmpStatus, p.PosName
        FROM Employee e
        INNER JOIN Department d ON e.DepartmentID = d.DepartmentID
        LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
        WHERE e.EmpStatus = 'on leave'
        ORDER BY d.DepartName, e.EmpLastName
    `;
    
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Group by department
        const reportByDept = {};
        results.forEach(emp => {
            if (!reportByDept[emp.DepartName]) {
                reportByDept[emp.DepartName] = {
                    department: emp.DepartName,
                    employees: [],
                    total: 0
                };
            }
            reportByDept[emp.DepartName].employees.push(emp);
            reportByDept[emp.DepartName].total++;
        });
        
        res.json({
            report: Object.values(reportByDept),
            grandTotal: results.length
        });
    });
});

// Search employees
// Enhanced Search employees endpoint
app.get('/api/employees/search', isAuthenticated, (req, res) => {
    const { q } = req.query;
    
    if (!q || q.trim() === '') {
        // If no search query, return all employees
        const query = `
            SELECT e.*, d.DepartName, p.PosName, p.RequiredQualification
            FROM Employee e
            LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
            LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
        `;
        db.query(query, (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            return res.json(results);
        });
    } else {
        // Search in multiple fields
        const searchTerm = `%${q}%`;
        const query = `
            SELECT e.*, d.DepartName, p.PosName, p.RequiredQualification
            FROM Employee e
            LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
            LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
            WHERE e.EmpFirstName LIKE ? 
               OR e.EmpLastName LIKE ? 
               OR e.EmpEmail LIKE ?
               OR e.EmpTelephone LIKE ?
               OR CONCAT(e.EmpFirstName, ' ', e.EmpLastName) LIKE ?
               OR d.DepartName LIKE ?
               OR p.PosName LIKE ?
        `;
        db.query(query, [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
// Modified POST endpoint for employees with validation
app.post('/api/employees', isAuthenticated, async (req, res) => {
    const { 
        EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, 
        EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, 
        EmpStatus, DepartmentID, PositionID, UserName, Password 
    } = req.body;
    
    // Check if DepartmentID exists
    if (DepartmentID) {
        const deptCheck = await new Promise((resolve) => {
            db.query('SELECT * FROM Department WHERE DepartmentID = ?', [DepartmentID], (err, results) => {
                if (err) resolve(false);
                else resolve(results.length > 0);
            });
        });
        
        if (!deptCheck) {
            return res.status(400).json({ error: 'Invalid Department ID. Department does not exist.' });
        }
    }
    
    // Check if PositionID exists
    if (PositionID) {
        const posCheck = await new Promise((resolve) => {
            db.query('SELECT * FROM `Position` WHERE PositionID = ?', [PositionID], (err, results) => {
                if (err) resolve(false);
                else resolve(results.length > 0);
            });
        });
        
        if (!posCheck) {
            return res.status(400).json({ error: 'Invalid Position ID. Position does not exist.' });
        }
    }
    
    // Check for duplicate email
    db.query('SELECT * FROM Employee WHERE EmpEmail = ?', [EmpEmail], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            return res.status(400).json({ error: 'Email already exists' });
        }
        
        let userID = null;
        if (UserName && Password) {
            const hashedPassword = await bcrypt.hash(Password, 10);
            db.query('INSERT INTO Users (UserName, Password) VALUES (?, ?)', 
                [UserName, hashedPassword], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                userID = result.insertId;
                insertEmployee();
            });
        } else {
            insertEmployee();
        }
        
        function insertEmployee() {
            db.query(`INSERT INTO Employee 
                (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, 
                 EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID, UserID)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, 
                 EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID || null, PositionID || null, userID],
                (err, result) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ id: result.insertId, message: 'Employee created' });
                });
        }
    });
});