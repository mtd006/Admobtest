/**
 * IT Customer Service System - COMPLETE WORKING VERSION
 * Google Apps Script Web Application
 * Author: Professional Systems
 */

// =====================================================================
// CONFIGURATION
// =====================================================================
const CONFIG = {
  SHEET_ID: '1ps-0BzgMLr_kwMSdnOyuk4jbzID1w_jfb9iJc7cBJgM',
  APP_NAME: 'IT Customer Service System',
  VERSION: '1.0.0'
};

// Sheet Names
const SHEET_NAMES = {
  USERS: 'Users',
  TICKETS: 'Tickets',
  PRODUCTS: 'Products',
  CONFIG: 'AdminConfig',
  MATERIALS: 'Materials',
  CATEGORIES: 'Categories'
};

// Admin Credentials
const ADMIN_CREDENTIALS = {
  USERNAME: 'mtd006',
  PASSWORD: 'Abc@123',
  PIN: '100001'
};

// User Roles
const USER_ROLES = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  USER: 'User'
};

// =====================================================================
// MAIN ENTRY POINT - FIXED
// =====================================================================
function doGet() {
  try {
    Logger.log('doGet called');

    // Serve the main HTML file
    const htmlOutput = HtmlService.createTemplateFromFile('Index');
    return htmlOutput.evaluate()
      .setTitle(CONFIG.APP_NAME)
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);

  } catch (error) {
    Logger.log('doGet error: ' + error.toString());
    return HtmlService.createHtmlOutput(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Error</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
          .error { color: #d32f2f; background: #ffebee; padding: 20px; border-radius: 5px; margin: 20px auto; max-width: 600px; }
          .btn { background: #4285f4; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin-top: 20px; }
        </style>
      </head>
      <body>
        <h1>Application Error</h1>
        <div class="error">
          <h3>${error.message}</h3>
          <p>Please try refreshing the page or contact support.</p>
        </div>
        <button class="btn" onclick="location.reload()">Refresh Page</button>
      </body>
      </html>
    `);
  }
}

// =====================================================================
// INITIALIZATION FUNCTIONS
// =====================================================================
function initializeApplication() {
  try {
    Logger.log('Initializing application...');

    // Initialize all sheets
    initializeSheets();

    // Add default admin user
    addDefaultAdmin();

    // Add sample products
    addSampleProducts();

    // Add default config
    addDefaultConfig();

    // Add default categories
    addDefaultCategories();

    Logger.log('Application initialized successfully');
    return {
      success: true,
      message: 'Application initialized successfully!',
      sheets: getSheetNames()
    };

  } catch (error) {
    Logger.log('Initialize error: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

function initializeSheets() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);

    // Create Users sheet
    let sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAMES.USERS);
      sheet.getRange('A1:M1').setValues([[
        'UserID', 'Username', 'Password', 'FullName', 'Email', 'Role',
        'Department', 'CreatedDate', 'LastLogin', 'Status', 'Phone', 'Address', 'Location'
      ]]);
      Logger.log('Created Users sheet');
    }

    // Create Tickets sheet
    sheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAMES.TICKETS);
      sheet.getRange('A1:T1').setValues([[
        'TicketID', 'UserID', 'ProductID', 'Rate', 'Subject', 'Description', 'Priority',
        'Status', 'CreatedDate', 'UpdatedDate', 'ClosedDate', 'AssignedTo',
        'SLA', 'ResolutionTime', 'CustomerRating', 'Attachments', 'Category', 'Remarks',
        'SuitableDate', 'SuitableTime'
      ]]);
      Logger.log('Created Tickets sheet');
    }

    // Create Products sheet
    sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAMES.PRODUCTS);
      // NOTE: Adjusted headers to match requirement: Rate is in Column D (4th column)
      sheet.getRange('A1:J1').setValues([[
        'ProductID', 'ProductName', 'ProductCode', 'Rate', 'Category', 'Version',
        'SupportTeam', 'SLA', 'SalesPerson', 'DocumentationURL', 'Status'
      ]]);
      Logger.log('Created Products sheet');
    }

    // Create Config sheet
    sheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAMES.CONFIG);
      sheet.getRange('A1:B1').setValues([['Key', 'Value']]);
      Logger.log('Created Config sheet');
    }

    // Create Materials sheet
    sheet = ss.getSheetByName(SHEET_NAMES.MATERIALS);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAMES.MATERIALS);
      sheet.getRange('A1:F1').setValues([[
        'MaterialID', 'TicketID', 'ItemName', 'Quantity', 'Amount', 'Remark'
      ]]);
      Logger.log('Created Materials sheet');
    }

    // Create Categories sheet
    sheet = ss.getSheetByName(SHEET_NAMES.CATEGORIES);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAMES.CATEGORIES);
      sheet.getRange('A1:B1').setValues([[
        'CategoryID', 'CategoryName'
      ]]);
      Logger.log('Created Categories sheet');
    }

    return true;

  } catch (error) {
    Logger.log('Initialize sheets error: ' + error.toString());
    throw error;
  }
}

function addDefaultAdmin() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);

    // Check if admin already exists
    const data = sheet.getDataRange().getValues();
    const adminExists = data.some(row => row[1] === ADMIN_CREDENTIALS.USERNAME);

    if (!adminExists) {
      const adminData = [
        'ADM001',
        ADMIN_CREDENTIALS.USERNAME,
        ADMIN_CREDENTIALS.PASSWORD,
        'System Administrator',
        'admin@system.com',
        USER_ROLES.SUPER_ADMIN,
        'IT Department',
        new Date().toISOString(),
        new Date().toISOString(),
        'Active',
        '+91 9876543210',
        'Head Office',
        'Pune, India'
      ];
      sheet.appendRow(adminData);
      Logger.log('Default admin user created');
    }

    return true;

  } catch (error) {
    Logger.log('Add admin error: ' + error.toString());
    throw error;
  }
}

function addSampleProducts() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);

    // Check if products already exist
    if (sheet.getLastRow() > 1) return;

    // Updated data to match Rate in Column D (Index 3), Category in Column E (Index 4)
    const sampleProducts = [
      ['PROD001', 'Windows 10 Professional', 'WIN10PRO', 5000, 'Operating System', '22H2', 'Team A', 24, 'John Doe', 'https://docs.microsoft.com', 'Active'],
      ['PROD002', 'Microsoft Office 365', 'MSO365', 3000, 'Productivity Suite', '2023', 'Team B', 12, 'Jane Smith', 'https://docs.microsoft.com', 'Active'],
      ['PROD003', 'Adobe Creative Cloud', 'ADBCC', 8000, 'Creative Software', '2024', 'Team C', 48, 'Mike Johnson', 'https://adobe.com', 'Active'],
      ['PROD004', 'QuickBooks Enterprise', 'QBE2024', 12000, 'Accounting Software', '2024', 'Team D', 24, 'Sarah Williams', 'https://quickbooks.com', 'Active'],
      ['PROD005', 'AutoCAD 2024', 'ACAD2024', 15000, 'CAD Software', '2024', 'Team E', 48, 'Robert Brown', 'https://autodesk.com', 'Active']
    ];

    sampleProducts.forEach(product => {
      sheet.appendRow(product);
    });

    Logger.log('Sample products added');
    return true;

  } catch (error) {
    Logger.log('Add products error: ' + error.toString());
    throw error;
  }
}

function addDefaultConfig() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CONFIG);

    // Clear existing config
    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).clear();
    }

    const defaultConfig = [
      ['BUSINESS_NAME', 'Tukaram Consultancy'],
      ['CURRENCY', '₹'],
      ['EMAIL', 'support@tukaramconsultancy.com'],
      ['PHONE', '+91 9876543210'],
      ['ADDRESS', 'Pune, Maharashtra, India'],
      ['LOGO_URL', ''],
      ['QR_URL', ''],
      ['SUPPORT_HOURS', '9:00 AM - 6:00 PM (Mon-Sat)'],
      ['TIMEZONE', 'Asia/Kolkata']
    ];

    defaultConfig.forEach(config => {
      sheet.appendRow(config);
    });

    Logger.log('Default config added');
    return true;

  } catch (error) {
    Logger.log('Add config error: ' + error.toString());
    throw error;
  }
}

function addDefaultCategories() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CATEGORIES);

    // Check if categories already exist
    if (sheet.getLastRow() > 1) return;

    const defaultCategories = [
      ['CAT001', 'Hardware Issue'],
      ['CAT002', 'Software Issue'],
      ['CAT003', 'Network Issue'],
      ['CAT004', 'Account Issue'],
      ['CAT005', 'Security Issue'],
      ['CAT006', 'Performance Issue'],
      ['CAT007', 'Installation Issue'],
      ['CAT008', 'Other']
    ];

    defaultCategories.forEach(category => {
      sheet.appendRow(category);
    });

    Logger.log('Default categories added');
    return true;

  } catch (error) {
    Logger.log('Add categories error: ' + error.toString());
    throw error;
  }
}

// =====================================================================
// AUTHENTICATION FUNCTIONS
// =====================================================================
function login(username, password, pin) {
  try {
    Logger.log('Login attempt: ' + username);

    // Check admin credentials
    if (username === ADMIN_CREDENTIALS.USERNAME &&
        password === ADMIN_CREDENTIALS.PASSWORD &&
        (pin === null || pin === ADMIN_CREDENTIALS.PIN)) {

      return {
        success: true,
        user: {
          userId: 'ADM001',
          username: ADMIN_CREDENTIALS.USERNAME,
          name: 'System Administrator',
          email: 'admin@system.com',
          role: USER_ROLES.SUPER_ADMIN,
          isAdmin: true
        }
      };
    }

    // Check user in Users sheet
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[1] === username && row[2] === password) {
        // Update last login
        sheet.getRange(i + 1, 9).setValue(new Date().toISOString());

        return {
          success: true,
          user: {
            userId: row[0] || 'USR' + i,
            username: row[1] || username,
            name: row[3] || username,
            email: row[4] || '',
            role: row[5] || USER_ROLES.USER,
            department: row[6] || '',
            isAdmin: row[5] === USER_ROLES.ADMIN || row[5] === USER_ROLES.SUPER_ADMIN,
            location: row[12] || ''
          }
        };
      }
    }

    return {
      success: false,
      error: 'Invalid username or password'
    };

  } catch (error) {
    Logger.log('Login error: ' + error.toString());
    return {
      success: false,
      error: 'Login failed: ' + error.message
    };
  }
}

function logout() {
  try {
    // In a real application, you might want to invalidate the session
    // For this simple example, we'll just return success
    return {
      success: true,
      message: 'Logged out successfully'
    };
  } catch (error) {
    Logger.log('Logout error: ' + error.toString());
    return {
      success: false,
      error: 'Logout failed: ' + error.message
    };
  }
}

function register(userData) {
  try {
    const { username, password, email, fullName, phone, location } = userData;

    Logger.log('Registration attempt: ' + username);

    // Check if user already exists
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === username) {
        return {
          success: false,
          error: 'Username already exists'
        };
      }
    }

    // Create new user
    const userId = 'USR' + (sheet.getLastRow() + 1000);
    const now = new Date().toISOString();

    const newUser = [
      userId,
      username,
      password,
      fullName,
      email,
      USER_ROLES.USER,
      '',
      now,
      now,
      'Active',
      phone || '',
      '',
      location || ''
    ];

    sheet.appendRow(newUser);

    Logger.log('User registered: ' + username);

    return {
      success: true,
      message: 'Registration successful',
      user: {
        userId: userId,
        username: username,
        name: fullName,
        email: email,
        role: USER_ROLES.USER,
        isAdmin: false,
        location: location || ''
      }
    };

  } catch (error) {
    Logger.log('Register error: ' + error.toString());
    return {
      success: false,
      error: 'Registration failed: ' + error.message
    };
  }
}

// =====================================================================
// TICKET MANAGEMENT
// =====================================================================
function createTicket(ticketData) {
  try {
    const ticketId = 'TKT' + new Date().getTime();
    const now = new Date().toISOString();

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.TICKETS);

    // FIXED: Ensure userId is properly handled
    const userId = ticketData.userId ? String(ticketData.userId).trim() : 'anonymous';

    const newTicket = [
      ticketId,
      userId, // Use trimmed userId
      ticketData.productId || '',
      ticketData.rate || 0,
      ticketData.subject || 'No Subject',
      ticketData.description || '',
      ticketData.priority || 'Medium',
      'Open',
      now,
      now,
      '',
      '',
      24, // Default SLA
      '',
      '',
      '',
      ticketData.category || '',
      '',
      ticketData.suitableDate || '',
      ticketData.suitableTime || ''
    ];

    sheet.appendRow(newTicket);

    Logger.log('Ticket created: ' + ticketId + ' for User: ' + userId);

    return {
      success: true,
      ticketId: ticketId,
      message: 'Ticket created successfully'
    };

  } catch (error) {
    Logger.log('Create ticket error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to create ticket: ' + error.message
    };
  }
}


function getUserTickets(userId) {
  try {
    if (!userId) {
      Logger.log('Get user tickets: No userId provided');
      return [];
    }

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const data = sheet.getDataRange().getValues();

    const userTickets = [];
    // FIX: Normalize userId to String and Trim to ensure matching works even with spaces or number/string mismatch
    const normalizedUserId = String(userId).trim();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      // FIX: Normalize the row's UserID to String and Trim
      const rowUserId = String(row[1]).trim();

      if (rowUserId === normalizedUserId) {
        userTickets.push({
          ticketId: row[0],
          subject: row[4],
          description: row[5],
          priority: row[6],
          status: row[7],
          createdDate: row[8],
          updatedDate: row[9],
          category: row[16]
        });
      }
    }

    // Debug log to help trace issues if they persist
    Logger.log(`Get user tickets for ${normalizedUserId}: Found ${userTickets.length} tickets.`);

    return userTickets;

  } catch (error) {
    Logger.log('Get user tickets error: ' + error.toString());
    return [];
  }
}

function getAllTickets() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const usersSheet = ss.getSheetByName(SHEET_NAMES.USERS);

    const ticketsData = ticketsSheet.getDataRange().getValues();
    const usersData = usersSheet.getDataRange().getValues();

    // Create a map of user IDs to user details
    const userMap = {};
    for (let i = 1; i < usersData.length; i++) {
      const row = usersData[i];
      userMap[row[0]] = {
        fullName: row[3],
        location: row[12]
      };
    }

    const tickets = [];

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];
      const userId = row[1];
      const userDetails = userMap[userId] || {};

      tickets.push({
        ticketId: row[0],
        userId: userId,
        userFullName: userDetails.fullName || 'Unknown',
        userLocation: userDetails.location || 'N/A',
        subject: row[4],
        priority: row[6],
        status: row[7],
        createdDate: row[8],
        updatedDate: row[9]
      });
    }

    return tickets;

  } catch (error) {
    Logger.log('Get all tickets error: ' + error.toString());
    return [];
  }
}


function getAllTicketsWithMaterialStatus() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const materialsSheet = ss.getSheetByName(SHEET_NAMES.MATERIALS);

    const ticketsData = ticketsSheet.getDataRange().getValues();
    const materialsData = materialsSheet.getDataRange().getValues();

    const tickets = [];

    // Create a map of ticket IDs to material status
    const ticketMaterialMap = {};
    for (let i = 1; i < materialsData.length; i++) {
      const ticketId = materialsData[i][1];
      ticketMaterialMap[ticketId] = true;
    }

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];
      const ticketId = row[0];

      tickets.push({
        ticketId: ticketId,
        subject: row[4],
        status: row[7],
        hasMaterialRequirements: ticketMaterialMap[ticketId] || false
      });
    }

    return tickets;

  } catch (error) {
    Logger.log('Get all tickets with material status error: ' + error.toString());
    return [];
  }
}

// =====================================================================
// FIXED: Enhanced Ticket Filtering Function
// =====================================================================
function getFilteredTickets(startDate, endDate, status) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const usersSheet = ss.getSheetByName(SHEET_NAMES.USERS);

    // Get all data
    const ticketsData = ticketsSheet.getDataRange().getValues();
    const usersData = usersSheet.getDataRange().getValues();

    // Create user map
    const userMap = {};
    for (let i = 1; i < usersData.length; i++) {
      const row = usersData[i];
      userMap[row[0]] = {
        fullName: row[3], // Full Name
        location: row[12] // Location
      };
    }

    const filteredTickets = [];

    // Parse dates
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    if (end) end.setHours(23, 59, 59, 999);

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];

      // Apply filters
      let match = true;

      // Date filter
      if (start || end) {
        const ticketDate = new Date(row[8]); // Created Date
        if (start && ticketDate < start) match = false;
        if (end && ticketDate > end) match = false;
      }

      // Status filter
      if (status && row[7] !== status) match = false;

      if (match) {
        const userId = row[1];
        const userDetails = userMap[userId] || {};

        filteredTickets.push({
          ticketId: row[0],
          userId: userId,
          userFullName: userDetails.fullName || 'Unknown',
          userLocation: userDetails.location || 'N/A',
          subject: row[4],
          priority: row[6],
          status: row[7],
          createdDate: row[8]
        });
      }
    }

    // Sort by date (newest first)
    filteredTickets.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));

    return filteredTickets;

  } catch (error) {
    Logger.log('Get filtered tickets error: ' + error.toString());
    return [];
  }
}

// =====================================================================
// FIXED: Enhanced ticket functions for better user/admin viewing
// =====================================================================
function getUserTicketsWithDetails(userId) {
  try {
    if (!userId) {
      Logger.log('Get user tickets with details: No userId provided');
      return [];
    }

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const productsSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);

    const ticketsData = ticketsSheet.getDataRange().getValues();
    const productsData = productsSheet.getDataRange().getValues();

    // Create product map for quick lookup
    const productMap = {};
    for (let i = 1; i < productsData.length; i++) {
      const row = productsData[i];
      productMap[row[0]] = {
        productName: row[1],
        productCode: row[2],
        rate: row[3]
      };
    }

    const userTickets = [];
    const normalizedUserId = String(userId).trim();

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];
      const rowUserId = String(row[1]).trim();

      if (rowUserId === normalizedUserId) {
        const productId = row[2];
        const productDetails = productMap[productId] || {};

        userTickets.push({
          ticketId: row[0],
          userId: row[1],
          productId: productId,
          productName: productDetails.productName || 'Unknown',
          rate: row[3] || productDetails.rate || 0,
          subject: row[4],
          description: row[5],
          priority: row[6],
          status: row[7],
          createdDate: row[8],
          updatedDate: row[9],
          closedDate: row[10],
          category: row[16],
          suitableDate: row[18],
          suitableTime: row[19]
        });
      }
    }

    Logger.log(`Found ${userTickets.length} tickets for user ${normalizedUserId}`);
    return userTickets;

  } catch (error) {
    Logger.log('Get user tickets with details error: ' + error.toString());
    return [];
  }
}

function updateTicketStatus(ticketId, newStatus, remark, sendEmail) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const data = sheet.getDataRange().getValues();

    let ticket = null;
    let rowIndex = -1;

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (String(row[0]).trim() === String(ticketId).trim()) {
        ticket = {
          ticketId: row[0],
          userId: row[1],
          subject: row[4],
          status: row[7]
        };
        rowIndex = i + 1;
        break;
      }
    }

    if (!ticket) {
      return {
        success: false,
        error: 'Ticket not found'
      };
    }

    // Update status and remarks
    sheet.getRange(rowIndex, 8).setValue(newStatus); // Status column (H)
    sheet.getRange(rowIndex, 10).setValue(new Date().toISOString()); // Updated date column (J)
    sheet.getRange(rowIndex, 18).setValue(remark); // Remarks column (R)

    // If status is Closed, set closed date
    if (newStatus === 'Closed') {
      sheet.getRange(rowIndex, 11).setValue(new Date().toISOString()); // Closed date column (K)
    }

    // Send email notification if requested
    if (sendEmail && newStatus === 'Closed') {
      sendTicketClosedEmail(ticket);
    }

    Logger.log('Ticket status updated: ' + ticketId + ' to ' + newStatus);

    return {
      success: true,
      message: 'Ticket status updated successfully'
    };

  } catch (error) {
    Logger.log('Update ticket status error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to update ticket status: ' + error.message
    };
  }
}

function sendTicketClosedEmail(ticket) {
  try {
    // Get user details
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const usersSheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const usersData = usersSheet.getDataRange().getValues();

    let userEmail = '';
    let userName = '';

    for (let i = 1; i < usersData.length; i++) {
      const row = usersData[i];
      if (row[0] === ticket.userId) {
        userEmail = row[4];
        userName = row[3];
        break;
      }
    }

    if (!userEmail) {
      Logger.log('User email not found for ticket: ' + ticket.ticketId);
      return;
    }

    // Get business config
    const configSheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
    const configData = configSheet.getDataRange().getValues();

    let businessName = 'IT Customer Service System';
    let businessEmail = 'support@system.com';

    for (let i = 1; i < configData.length; i++) {
      const key = configData[i][0];
      const value = configData[i][1];

      if (key === 'BUSINESS_NAME') businessName = value;
      if (key === 'EMAIL') businessEmail = value;
    }

    // Send email
    const subject = `Ticket ${ticket.ticketId} has been closed`;
    const body = `
      Dear ${userName},

      Your ticket "${ticket.subject}" (ID: ${ticket.ticketId}) has been closed.

      If you have any further questions, please contact us at ${businessEmail}.

      Thank you for using ${businessName}.
    `;

    MailApp.sendEmail({
      to: userEmail,
      subject: subject,
      body: body
    });

    Logger.log('Email sent to user: ' + userEmail);

  } catch (error) {
    Logger.log('Send email error: ' + error.toString());
  }
}

function deleteTicket(ticketId, userId) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const data = sheet.getDataRange().getValues();

    // FIX: Normalize userId for comparison
    const normalizedUserId = String(userId).trim();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] === ticketId) {
        // Check if the ticket belongs to the user
        // FIX: Normalize row's UserID to String and Trim
        if (String(row[1]).trim() !== normalizedUserId) {
          return {
            success: false,
            error: 'You can only delete your own tickets'
          };
        }

        // Delete the row
        sheet.deleteRow(i + 1);

        Logger.log('Ticket deleted: ' + ticketId);

        return {
          success: true,
          message: 'Ticket deleted successfully'
        };
      }
    }

    return {
      success: false,
      error: 'Ticket not found'
    };

  } catch (error) {
    Logger.log('Delete ticket error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to delete ticket: ' + error.message
    };
  }
}

// =====================================================================
// USER MANAGEMENT
// =====================================================================
function getUserById(userId) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getValues();

    const searchId = String(userId).trim();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (String(row[0]).trim() === searchId) {
        return {
          userId: row[0],
          username: row[1],
          fullName: row[3],
          email: row[4],
          role: row[5],
          department: row[6],
          createdDate: row[7],
          lastLogin: row[8],
          status: row[9],
          phone: row[10],
          address: row[11],
          location: row[12]
        };
      }
    }
    return null;
  } catch (error) {
    Logger.log('Get user by ID error: ' + error.toString());
    return null;
  }
}

// =====================================================================
// PRODUCT MANAGEMENT
// =====================================================================
function getAllProducts() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    const data = sheet.getDataRange().getValues();

    const products = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      products.push({
        productId: row[0],
        productName: row[1],
        productCode: row[2],
        // FIXED: Issue 1 - Swapped Rate and Category indices to match user requirement (Rate in D/Index 3)
        rate: row[3],
        category: row[4],
        version: row[5],
        supportTeam: row[6],
        sla: row[7],
        salesPerson: row[8],
        documentationURL: row[9],
        status: row[10]
      });
    }

    return products;

  } catch (error) {
    Logger.log('Get products error: ' + error.toString());
    return [];
  }
}

function getProductCategories() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CATEGORIES);
    const data = sheet.getDataRange().getValues();

    const categories = [];

    // Get categories from Categories sheet
    for (let i = 1; i < data.length; i++) {
      const category = data[i][1]; // Category name is in column B (index 1)
      if (category && !categories.includes(category)) {
        categories.push(category);
      }
    }

    return categories;

  } catch (error) {
    Logger.log('Get product categories error: ' + error.toString());
    return [];
  }
}

function addProduct(productData) {
  try {
    const productId = 'PROD' + new Date().getTime();

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);

    // FIXED: Issue 1 - Rearranged data to save Rate in Column D (Index 3) and Category in Column E (Index 4)
    const newProduct = [
      productId,
      productData.productName,
      productData.productCode,
      productData.rate,           // Column D
      productData.category,       // Column E
      productData.version,
      productData.supportTeam,
      productData.sla,
      productData.salesPerson,
      productData.documentationURL || '',
      productData.status
    ];

    sheet.appendRow(newProduct);

    Logger.log('Product added: ' + productId);

    return {
      success: true,
      productId: productId,
      message: 'Product added successfully'
    };

  } catch (error) {
    Logger.log('Add product error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to add product: ' + error.message
    };
  }
}

function deleteProduct(productId) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] === productId) {
        // Delete the row
        sheet.deleteRow(i + 1);

        Logger.log('Product deleted: ' + productId);

        return {
          success: true,
          message: 'Product deleted successfully'
        };
      }
    }

    return {
      success: false,
      error: 'Product not found'
    };

  } catch (error) {
    Logger.log('Delete product error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to delete product: ' + error.message
    };
  }
}

// =====================================================================
// MATERIAL MANAGEMENT
// =====================================================================
function getTicketMaterials(ticketId) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.MATERIALS);
    const data = sheet.getDataRange().getValues();

    const materials = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[1] === ticketId) {
        materials.push({
          materialId: row[0],
          ticketId: row[1],
          itemName: row[2],
          quantity: row[3],
          amount: row[4],
          remark: row[5]
        });
      }
    }

    return materials;

  } catch (error) {
    Logger.log('Get ticket materials error: ' + error.toString());
    return [];
  }
}

function saveTicketMaterials(ticketId, materials) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.MATERIALS);

    // Remove existing materials for this ticket
    const data = sheet.getDataRange().getValues();
    const rowsToDelete = [];

    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === ticketId) {
        rowsToDelete.push(i + 1); // +1 because sheet rows are 1-indexed
      }
    }

    // Delete rows in reverse order to avoid index shifting
    for (let i = rowsToDelete.length - 1; i >= 0; i--) {
      sheet.deleteRow(rowsToDelete[i]);
    }

    // Add new materials
    materials.forEach(material => {
      const materialId = 'MAT' + new Date().getTime() + Math.random().toString(36).substring(2, 5);
      sheet.appendRow([
        materialId,
        ticketId,
        material.itemName,
        material.quantity,
        material.amount,
        material.remark || ''
      ]);
    });

    Logger.log('Materials saved for ticket: ' + ticketId);

    return {
      success: true,
      message: 'Material list saved successfully'
    };

  } catch (error) {
    Logger.log('Save ticket materials error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to save material list: ' + error.message
    };
  }
}

// =====================================================================
// CATEGORY MANAGEMENT
// =====================================================================
function getTicketCategories() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CATEGORIES);
    const data = sheet.getDataRange().getValues();

    const categories = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      categories.push(row[1]); // Category name is in column B
    }

    return categories;

  } catch (error) {
    Logger.log('Get ticket categories error: ' + error.toString());
    return [];
  }
}

function addCategory(categoryName) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CATEGORIES);
    const data = sheet.getDataRange().getValues();

    // Check if category already exists
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === categoryName) {
        return {
          success: false,
          error: 'Category already exists'
        };
      }
    }

    // Add new category
    const categoryId = 'CAT' + new Date().getTime();
    sheet.appendRow([categoryId, categoryName]);

    Logger.log('Category added: ' + categoryName);

    return {
      success: true,
      categoryId: categoryId,
      message: 'Category added successfully'
    };

  } catch (error) {
    Logger.log('Add category error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to add category: ' + error.message
    };
  }
}

function deleteCategory(categoryId) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CATEGORIES);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] === categoryId) {
        // Delete the row
        sheet.deleteRow(i + 1);

        Logger.log('Category deleted: ' + categoryId);

        return {
          success: true,
          message: 'Category deleted successfully'
        };
      }
    }

    return {
      success: false,
      error: 'Category not found'
    };

  } catch (error) {
    Logger.log('Delete category error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to delete category: ' + error.message
    };
  }
}

// =====================================================================
// ADMIN FUNCTIONS
// =====================================================================
function getAllUsers() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getValues();

    const users = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      users.push({
        userId: row[0],
        username: row[1],
        fullName: row[3],
        email: row[4],
        role: row[5],
        department: row[6],
        createdDate: row[7],
        lastLogin: row[8],
        status: row[9],
        phone: row[10],
        address: row[11],
        location: row[12]
      });
    }

    return users;

  } catch (error) {
    Logger.log('Get all users error: ' + error.toString());
    return [];
  }
}

function updateUser(userId, userData) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (String(row[0]) == String(userId)) {
        // Update user data
        if (userData.fullName) sheet.getRange(i + 1, 4).setValue(userData.fullName);
        if (userData.email) sheet.getRange(i + 1, 5).setValue(userData.email);
        if (userData.role) sheet.getRange(i + 1, 6).setValue(userData.role);
        if (userData.department) sheet.getRange(i + 1, 7).setValue(userData.department);
        if (userData.status) sheet.getRange(i + 1, 10).setValue(userData.status);
        if (userData.phone) sheet.getRange(i + 1, 11).setValue(userData.phone);
        if (userData.address) sheet.getRange(i + 1, 12).setValue(userData.address);
        if (userData.location) sheet.getRange(i + 1, 13).setValue(userData.location);

        Logger.log('User updated: ' + userId);

        return {
          success: true,
          message: 'User updated successfully'
        };
      }
    }

    return {
      success: false,
      error: 'User not found'
    };

  } catch (error) {
    Logger.log('Update user error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to update user: ' + error.message
    };
  }
}

function deleteUser(userId) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] === userId) {
        // Delete the row
        sheet.deleteRow(i + 1);

        Logger.log('User deleted: ' + userId);

        return {
          success: true,
          message: 'User deleted successfully'
        };
      }
    }

    return {
      success: false,
      error: 'User not found'
    };

  } catch (error) {
    Logger.log('Delete user error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to delete user: ' + error.message
    };
  }
}

function updateProduct(productId, productData) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] === productId) {
        // Update product data
        if (productData.productName) sheet.getRange(i + 1, 2).setValue(productData.productName);
        if (productData.productCode) sheet.getRange(i + 1, 3).setValue(productData.productCode);
        // FIXED: Issue 1 - Swapped indices for Rate (4) and Category (5)
        if (productData.rate) sheet.getRange(i + 1, 4).setValue(productData.rate);
        if (productData.category) sheet.getRange(i + 1, 5).setValue(productData.category);
        if (productData.version) sheet.getRange(i + 1, 6).setValue(productData.version);
        if (productData.supportTeam) sheet.getRange(i + 1, 7).setValue(productData.supportTeam);
        if (productData.sla) sheet.getRange(i + 1, 8).setValue(productData.sla);
        if (productData.salesPerson) sheet.getRange(i + 1, 9).setValue(productData.salesPerson);
        if (productData.documentationURL) sheet.getRange(i + 1, 10).setValue(productData.documentationURL);
        if (productData.status) sheet.getRange(i + 1, 11).setValue(productData.status);

        Logger.log('Product updated: ' + productId);

        return {
          success: true,
          message: 'Product updated successfully'
        };
      }
    }

    return {
      success: false,
      error: 'Product not found'
    };

  } catch (error) {
    Logger.log('Update product error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to update product: ' + error.message
    };
  }
}

// =====================================================================
// CONFIGURATION FUNCTIONS
// =====================================================================
function getSystemConfig() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
    const data = sheet.getDataRange().getValues();

    const config = {};

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      config[row[0]] = row[1];
    }

    return config;

  } catch (error) {
    Logger.log('Get system config error: ' + error.toString());
    return {};
  }
}

// Alias function for backward compatibility
function getBusinessConfig() {
  return getSystemConfig();
}

function updateSystemConfig(configData) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
    const data = sheet.getDataRange().getValues();

    Logger.log('Updating System Config with data: ' + JSON.stringify(configData));

    // Create a map of existing config keys to row indices
    const configMap = {};
    for (let i = 1; i < data.length; i++) {
        // Log keys being mapped to debug mismatches
      configMap[data[i][0]] = i + 1; // +1 because sheet rows are 1-indexed
    }

    // Update existing config or add new ones
    for (const key in configData) {
      if (configMap[key]) {
        Logger.log('Updating existing key: ' + key + ' Row: ' + configMap[key] + ' Value: ' + configData[key]);
        sheet.getRange(configMap[key], 2).setValue(configData[key]);
      } else {
        Logger.log('Adding new key: ' + key + ' Value: ' + configData[key]);
        sheet.appendRow([key, configData[key]]);
      }
    }

    // Force flush to ensure writes happen
    SpreadsheetApp.flush();

    Logger.log('System config updated successfully');

    return {
      success: true,
      message: 'System configuration updated successfully'
    };

  } catch (error) {
    Logger.log('Update system config error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to update system configuration: ' + error.message
    };
  }
}

// Alias function for backward compatibility
function updateBusinessConfig(configData) {
  return updateSystemConfig(configData);
}

// =====================================================================
// FIXED: Enhanced file upload function
// =====================================================================
// =====================================================================
// FIXED: Enhanced file upload function
// =====================================================================
function uploadFile(fileData, fileName, fileType) {
  try {
    Logger.log('Upload file called: ' + fileName);

    // Validate input
    if (!fileData || !fileName || !fileType) {
      throw new Error('Invalid file data provided');
    }

    // Extract base64 data from data URL if present
    let base64Data = fileData;
    if (fileData.startsWith('data:')) {
      base64Data = fileData.split(',')[1];
    }

    // Decode base64 data
    const decoded = Utilities.base64Decode(base64Data);
    const blob = Utilities.newBlob(decoded, fileType, fileName);

    // Create a folder for uploads
    const folderName = 'ITCustomerServiceUploads';
    let folder = DriveApp.getFoldersByName(folderName).hasNext()
      ? DriveApp.getFoldersByName(folderName).next()
      : DriveApp.createFolder(folderName);

    // Create file
    const file = folder.createFile(blob);

    // Set sharing permissions
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Get the direct image URL
    const fileUrl = `https://drive.google.com/uc?export=view&id=${file.getId()}`;

    Logger.log('File uploaded successfully. URL: ' + fileUrl);

    return {
      success: true,
      fileUrl: fileUrl,
      fileId: file.getId()
    };

  } catch (error) {
    Logger.log('File upload error: ' + error.toString());
    throw new Error('Failed to upload file: ' + error.message);
  }
}

// =====================================================================
// FIXED: saveSettingsWithFiles function
// =====================================================================
// FIXED: saveSettingsWithFiles function - Complete fix
// =====================================================================
function saveSettingsWithFiles(configData, logoFile, qrFile) {
  try {
    Logger.log('saveSettingsWithFiles called');
    Logger.log('Config data keys: ' + Object.keys(configData).join(', '));

    let logoUrl = configData.LOGO_URL || '';
    let qrUrl = configData.QR_URL || '';

    // Upload logo if provided
    if (logoFile && logoFile.data && logoFile.data !== '') {
      Logger.log('Uploading logo file...');
      try {
        const logoResult = uploadFile(logoFile.data, logoFile.name, logoFile.type);
        if (logoResult.success) {
          logoUrl = logoResult.fileUrl;
          Logger.log('Logo uploaded: ' + logoUrl);
        }
      } catch (logoError) {
        Logger.log('Logo upload failed: ' + logoError.message);
        // Continue without logo if upload fails
      }
    }

    // Upload QR code if provided - FIXED: Proper condition check
    if (qrFile && qrFile.data && qrFile.data !== '') {
      Logger.log('Uploading QR file... Name: ' + qrFile.name);
      try {
        const qrResult = uploadFile(qrFile.data, qrFile.name, qrFile.type);
        if (qrResult.success) {
          qrUrl = qrResult.fileUrl;
          Logger.log('QR uploaded: ' + qrUrl);
        } else {
          Logger.log('QR upload returned success: false');
        }
      } catch (qrError) {
        Logger.log('QR upload failed: ' + qrError.message);
        // Continue without QR if upload fails
      }
    } else {
      Logger.log('QR file data not provided or empty');
      Logger.log('QR file object: ' + JSON.stringify(qrFile));
    }

    // Update config with new URLs
    configData.LOGO_URL = logoUrl;
    configData.QR_URL = qrUrl;

    Logger.log('Final LOGO_URL: ' + logoUrl);
    Logger.log('Final QR_URL: ' + qrUrl);

    // Save to sheet
    const result = updateSystemConfig(configData);

    // Double-check that URLs were saved
    if (result.success) {
      const savedConfig = getSystemConfig();
      Logger.log('Saved LOGO_URL in sheet: ' + savedConfig.LOGO_URL);
      Logger.log('Saved QR_URL in sheet: ' + savedConfig.QR_URL);
    }

    return result;

  } catch (error) {
    Logger.log('Save settings with files error: ' + error.toString());
    Logger.log('Stack trace: ' + error.stack);
    return {
      success: false,
      error: 'Failed to save settings: ' + error.message
    };
  }
}

// =====================================================================
// FIXED: getTicketById function - COMPLETE VERSION
// =====================================================================
function getTicketById(ticketId) {
  try {
    Logger.log('Searching for ticket ID: ' + ticketId);

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAMES.TICKETS);

    if (!sheet) {
      Logger.log('Tickets sheet not found');
      return null;
    }

    const data = sheet.getDataRange().getValues();

    // Normalize the search ID
    const searchId = String(ticketId).trim().toUpperCase();

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row.length < 1) continue;

      const rowId = String(row[0]).trim().toUpperCase();

      if (rowId === searchId) {
        Logger.log('Found ticket at row ' + i);

        // Get product details for this ticket
        const productsSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);
        let productName = 'Unknown';
        let productCode = '';
        let productRate = 0;

        if (productsSheet) {
          const productsData = productsSheet.getDataRange().getValues();
          for (let j = 1; j < productsData.length; j++) {
            if (String(productsData[j][0]).trim() === String(row[2]).trim()) {
              productName = productsData[j][1] || 'Unknown';
              productCode = productsData[j][2] || '';
              productRate = productsData[j][3] || 0;
              break;
            }
          }
        }

        return {
          ticketId: row[0],
          userId: row[1],
          productId: row[2],
          productName: productName,
          productCode: productCode,
          rate: row[3] || productRate,
          subject: row[4] || 'No Subject',
          description: row[5] || '',
          priority: row[6] || 'Medium',
          status: row[7] || 'Open',
          createdDate: row[8] || new Date().toISOString(),
          updatedDate: row[9] || new Date().toISOString(),
          closedDate: row[10] || '',
          assignedTo: row[11] || '',
          sla: row[12] || 24,
          resolutionTime: row[13] || '',
          customerRating: row[14] || '',
          attachments: row[15] || '',
          category: row[16] || '',
          remarks: row[17] || '',
          suitableDate: row[18] || '',
          suitableTime: row[19] || ''
        };
      }
    }

    Logger.log('Ticket not found: ' + ticketId);
    return null;

  } catch (error) {
    Logger.log('Get ticket by ID error: ' + error.toString());
    Logger.log('Stack trace: ' + error.stack);
    return null;
  }
}


// =====================================================================
// FIXED: Enhanced ticket functions for better user/admin viewing
// =====================================================================
function getUserTicketsWithDetails(userId) {
  try {
    if (!userId) {
      Logger.log('Get user tickets with details: No userId provided');
      return [];
    }

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const productsSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);

    // Check if sheets exist
    if (!ticketsSheet || !productsSheet) {
      Logger.log('Critical Error: Tickets or Products sheet not found');
      return [];
    }

    const ticketsData = ticketsSheet.getDataRange().getValues();
    const productsData = productsSheet.getDataRange().getValues();

    // Create product map for quick lookup
    const productMap = {};
    for (let i = 1; i < productsData.length; i++) {
      const row = productsData[i];
      if (row.length > 3) {
        productMap[row[0]] = {
          productName: row[1],
          productCode: row[2],
          rate: row[3]
        };
      }
    }

    // Normalization helper
    const normalize = (id) => String(id).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    const userTickets = [];
    const normalizedUserId = normalize(userId);

    Logger.log('Searching for tickets for User ID: ' + userId + ' (Normalized: ' + normalizedUserId + ')');

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];
      if (row.length < 2) continue;

      const rowUserId = row[1];
      const rowUserIdClean = normalize(rowUserId);

      if (rowUserIdClean === normalizedUserId) {
        const productId = row[2];
        const productDetails = productMap[productId] || {};

        userTickets.push({
          ticketId: row[0],
          userId: row[1],
          productId: productId,
          productName: productDetails.productName || 'Unknown',
          rate: row[3] || productDetails.rate || 0,
          subject: row[4],
          description: row[5],
          priority: row[6],
          status: row[7],
          createdDate: row[8],
          updatedDate: row[9],
          closedDate: row[10],
          category: row[16],
          suitableDate: row[18],
          suitableTime: row[19]
        });
      }
    }

    Logger.log(`Found ${userTickets.length} tickets for user ${normalizedUserId}`);
    return userTickets;

  } catch (error) {
    Logger.log('Get user tickets with details error: ' + error.toString());
    Logger.log('Stack: ' + error.stack);
    return [];
  }
}



// =====================================================================
// DASHBOARD AND REPORTS FUNCTIONS
// =====================================================================
function getDashboardData(userId, isAdmin) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const usersSheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const productsSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);

    const ticketsData = ticketsSheet.getDataRange().getValues();
    const usersData = usersSheet.getDataRange().getValues();
    const productsData = productsSheet.getDataRange().getValues();

    // Calculate ticket statistics
    const ticketStats = {
      total: 0,
      open: 0,
      inProgress: 0,
      closed: 0
    };

    // Calculate tickets by priority
    const priorityStats = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0
    };

    // Calculate tickets by category
    const categoryStats = {};

    // Calculate tickets by month (last 6 months)
    const monthlyStats = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = date.toISOString().substring(0, 7); // YYYY-MM format
      monthlyStats[monthKey] = 0;
    }

    // FIX: Prepare normalized userId for comparison if user is not admin
    let normalizedUserId = '';
    if (!isAdmin && userId) {
      normalizedUserId = String(userId).trim();
    }

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];

      // FIX: Filter tickets for regular users
      // If the user is not an admin, only process tickets belonging to them
      if (!isAdmin && normalizedUserId) {
        const rowUserId = String(row[1]).trim();
        if (rowUserId !== normalizedUserId) {
          continue; // Skip tickets that don't belong to this user
        }
      }

      ticketStats.total++;

      // Status stats
      const status = row[7];
      if (status === 'Open') ticketStats.open++;
      else if (status === 'In Progress') ticketStats.inProgress++;
      else if (status === 'Closed') ticketStats.closed++;

      // Priority stats
      const priority = row[6];
      if (priority === 'Low') priorityStats.low++;
      else if (priority === 'Medium') priorityStats.medium++;
      else if (priority === 'High') priorityStats.high++;
      else if (priority === 'Critical') priorityStats.critical++;

      // Category stats
      const category = row[16] || 'Uncategorized';
      categoryStats[category] = (categoryStats[category] || 0) + 1;

      // Monthly stats
      const createdDate = new Date(row[8]);
      const monthKey = createdDate.toISOString().substring(0, 7);
      if (monthlyStats[monthKey] !== undefined) {
        monthlyStats[monthKey]++;
      }
    }

    // Calculate average resolution time for closed tickets
    let totalResolutionTime = 0;
    let closedTicketCount = 0;

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];

      // FIX: Apply filter for resolution time stats as well
      if (!isAdmin && normalizedUserId) {
        const rowUserId = String(row[1]).trim();
        if (rowUserId !== normalizedUserId) continue;
      }

      if (row[7] === 'Closed' && row[10] && row[8]) {
        const closedDate = new Date(row[10]);
        const createdDate = new Date(row[8]);
        const resolutionTime = Math.round((closedDate - createdDate) / (1000 * 60 * 60)); // in hours
        totalResolutionTime += resolutionTime;
        closedTicketCount++;
      }
    }

    const avgResolutionTime = closedTicketCount > 0 ? Math.round(totalResolutionTime / closedTicketCount) : 0;

    // Get top products by ticket count
    const productTicketCount = {};
    for (let i = 1; i < ticketsData.length; i++) {

       // FIX: Apply filter for product stats
      if (!isAdmin && normalizedUserId) {
        const rowUserId = String(ticketsData[i][1]).trim();
        if (rowUserId !== normalizedUserId) continue;
      }

      const productId = ticketsData[i][2];
      if (productId) {
        productTicketCount[productId] = (productTicketCount[productId] || 0) + 1;
      }
    }

    // Sort products by ticket count and get top 5
    const topProducts = Object.entries(productTicketCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([productId, count]) => {
        // Get product name
        let productName = 'Unknown Product';
        for (let i = 1; i < productsData.length; i++) {
          if (productsData[i][0] === productId) {
            productName = productsData[i][1];
            break;
          }
        }
        return { productId, productName, ticketCount: count };
      });

    return {
      ticketStats,
      priorityStats,
      categoryStats,
      monthlyStats,
      avgResolutionTime,
      topProducts,
      totalUsers: usersData.length - 1, // Subtract header row
      totalProducts: productsData.length - 1 // Subtract header row
    };

  } catch (error) {
    Logger.log('Get dashboard data error: ' + error.toString());
    return {};
  }
}

function getDashboardStats(userId, isAdmin) {
  try {
    // FIX: Pass userId and isAdmin to getDashboardData
    const dashboardData = getDashboardData(userId, isAdmin);

    return {
      success: true,
      totalTickets: dashboardData.ticketStats.total,
      openTickets: dashboardData.ticketStats.open,
      closedTickets: dashboardData.ticketStats.closed,
      totalProducts: dashboardData.totalProducts
    };

  } catch (error) {
    Logger.log('Get dashboard stats error: ' + error.toString());
    return {
      success: false,
      error: error.message
    };
  }
}

function getTicketReport(startDate, endDate) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const ticketsSheet = ss.getSheetByName(SHEET_NAMES.TICKETS);
    const usersSheet = ss.getSheetByName(SHEET_NAMES.USERS);
    const productsSheet = ss.getSheetByName(SHEET_NAMES.PRODUCTS);

    const ticketsData = ticketsSheet.getDataRange().getValues();
    const usersData = usersSheet.getDataRange().getValues();
    const productsData = productsSheet.getDataRange().getValues();

    // Create maps for user and product details
    const userMap = {};
    for (let i = 1; i < usersData.length; i++) {
      const row = usersData[i];
      userMap[row[0]] = {
        fullName: row[3],
        department: row[6],
        location: row[12]
      };
    }

    const productMap = {};
    for (let i = 1; i < productsData.length; i++) {
      const row = productsData[i];
      productMap[row[0]] = {
        productName: row[1],
        category: row[4] // Category is now at index 4
      };
    }

    // Parse date strings to Date objects for comparison
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    // Set end date to end of day for inclusive comparison
    if (end) {
      end.setHours(23, 59, 59, 999);
    }

    const reportData = [];

    for (let i = 1; i < ticketsData.length; i++) {
      const row = ticketsData[i];
      const ticketDate = new Date(row[8]); // CreatedDate is in column 9 (index 8)

      // Apply date range filter
      let dateMatch = true;
      if (start && ticketDate < start) dateMatch = false;
      if (end && ticketDate > end) dateMatch = false;

      if (dateMatch) {
        const userId = row[1];
        const productId = row[2];
        const userDetails = userMap[userId] || {};
        const productDetails = productMap[productId] || {};

        reportData.push({
          ticketId: row[0],
          createdDate: row[8],
          userId: userId,
          userFullName: userDetails.fullName || 'Unknown',
          userDepartment: userDetails.department || 'N/A',
          userLocation: userDetails.location || 'N/A',
          productId: productId,
          productName: productDetails.productName || 'Unknown',
          productCategory: productDetails.category || 'N/A',
          subject: row[4],
          priority: row[6],
          status: row[7],
          closedDate: row[10],
          category: row[16],
          resolutionTime: row[13] || ''
        });
      }
    }

    return reportData;

  } catch (error) {
    Logger.log('Get ticket report error: ' + error.toString());
    return [];
  }
}

function generateTicketReportPDF(startDate, endDate) {
  try {
    // Get report data
    const reportData = getTicketReport(startDate, endDate);

    // Create a temporary document
    const doc = DocumentApp.create('Ticket Report ' + startDate + ' to ' + endDate);
    const body = doc.getBody();

    // Add title
    body.appendParagraph('IT Customer Service System - Ticket Report')
      .setHeading(DocumentApp.ParagraphHeading.HEADING1);

    body.appendParagraph('Report Period: ' + startDate + ' to ' + endDate);
    body.appendParagraph('Generated on: ' + new Date().toLocaleString());

    // Add summary
    body.appendParagraph('\nSummary')
      .setHeading(DocumentApp.ParagraphHeading.HEADING2);

    const totalTickets = reportData.length;
    const openTickets = reportData.filter(t => t.status === 'Open').length;
    const inProgressTickets = reportData.filter(t => t.status === 'In Progress').length;
    const closedTickets = reportData.filter(t => t.status === 'Closed').length;

    body.appendParagraph('Total Tickets: ' + totalTickets);
    body.appendParagraph('Open Tickets: ' + openTickets);
    body.appendParagraph('In Progress Tickets: ' + inProgressTickets);
    body.appendParagraph('Closed Tickets: ' + closedTickets);

    // Add table
    body.appendParagraph('\nTicket Details')
      .setHeading(DocumentApp.ParagraphHeading.HEADING2);

    const table = body.appendTable();

    // Add header row
    const headerRow = table.appendTableRow();
    headerRow.appendTableCell('Ticket ID');
    headerRow.appendTableCell('Date');
    headerRow.appendTableCell('User');
    headerRow.appendTableCell('Product');
    headerRow.appendTableCell('Subject');
    headerRow.appendTableCell('Priority');
    headerRow.appendTableCell('Status');

    // Add data rows
    reportData.forEach(ticket => {
      const row = table.appendTableRow();
      row.appendTableCell(ticket.ticketId);
      row.appendTableCell(new Date(ticket.createdDate).toLocaleDateString());
      row.appendTableCell(ticket.userFullName);
      row.appendTableCell(ticket.productName);
      row.appendTableCell(ticket.subject);
      row.appendTableCell(ticket.priority);
      row.appendTableCell(ticket.status);
    });

    // Save and close
    doc.saveAndClose();

    // Get the PDF
    const pdfBlob = DriveApp.getFileById(doc.getId()).getAs('application/pdf');

    // Delete the temporary document
    DriveApp.getFileById(doc.getId()).setTrashed(true);

    // Return the PDF
    return {
      success: true,
      pdfBlob: pdfBlob,
      fileName: 'Ticket_Report_' + startDate + '_to_' + endDate + '.pdf'
    };

  } catch (error) {
    Logger.log('Generate ticket report PDF error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to generate report: ' + error.message
    };
  }
}

// Generate reports
function generateReport(reportType) {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    let data, sheetName, fileName;

    switch(reportType) {
      case 'tickets':
        sheetName = SHEET_NAMES.TICKETS;
        fileName = 'Tickets_Report';
        break;
      case 'products':
        sheetName = SHEET_NAMES.PRODUCTS;
        fileName = 'Products_Report';
        break;
      case 'materials':
        sheetName = SHEET_NAMES.MATERIALS;
        fileName = 'Materials_Report';
        break;
      default:
        return {
          success: false,
          error: 'Invalid report type'
        };
    }

    const sheet = ss.getSheetByName(sheetName);
    data = sheet.getDataRange().getValues();

    // Create a new spreadsheet for the report
    const reportSpreadsheet = SpreadsheetApp.create(fileName + '_' + new Date().toISOString().slice(0, 10));
    const reportSheet = reportSpreadsheet.getActiveSheet();

    // Copy the data to the new spreadsheet
    reportSheet.getRange(1, 1, data.length, data[0].length).setValues(data);

    // Get the file URL
    const fileUrl = reportSpreadsheet.getUrl();

    return {
      success: true,
      message: 'Report generated successfully',
      fileUrl: fileUrl
    };

  } catch (error) {
    Logger.log('Generate report error: ' + error.toString());
    return {
      success: false,
      error: 'Failed to generate report: ' + error.message
    };
  }
}

// =====================================================================
// UTILITY FUNCTIONS
// =====================================================================
function getSheetNames() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    return ss.getSheets().map(sheet => sheet.getName());
  } catch (error) {
    Logger.log('Get sheet names error: ' + error.toString());
    return [];
  }
}

function testConnection() {
  try {
    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheetName = ss.getSheets()[0].getName();
    return {
      success: true,
      message: 'Connection successful',
      sheetName: sheetName
    };
  } catch (error) {
    Logger.log('Test connection error: ' + error.toString());
    return {
      success: false,
      error: 'Connection failed: ' + error.message
    };
  }
}

function formatCurrency(amount) {
  try {
    const config = getSystemConfig();
    const currency = config.CURRENCY || '₹';
    return currency + ' ' + parseFloat(amount).toFixed(2);
  } catch (error) {
    Logger.log('Format currency error: ' + error.toString());
    return '₹ ' + parseFloat(amount).toFixed(2);
  }
}

function formatDate(dateString) {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  } catch (error) {
    Logger.log('Format date error: ' + error.toString());
    return dateString;
  }
}

function formatDateTime(dateString) {
  try {
    const date = new Date(dateString);
    return date.toLocaleString();
  } catch (error) {
    Logger.log('Format date time error: ' + error.toString());
    return dateString;
  }
}

function generateId(prefix) {
  return prefix + new Date().getTime();
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input.replace(/<[^>]*>?/gm, '');
}

// =====================================================================
// TRIGGER FUNCTIONS
// =====================================================================
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('IT Customer Service System')
      .addItem('Initialize Application', 'initializeApplication')
      .addItem('Test Connection', 'testConnection')
      .addToUi();
  } catch (error) {
    Logger.log('onOpen error: ' + error.toString());
  }
}

// =====================================================================
// DEPLOYMENT HELPER
// =====================================================================
function deployWebApp() {
  try {
    const url = ScriptApp.getService().getUrl();
    Logger.log('Web app URL: ' + url);
    return url;
  } catch (error) {
    Logger.log('Deploy web app error: ' + error.toString());
    return null;
  }
}}