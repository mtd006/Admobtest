// ------------------------------------------------------------------
// QC Management System - Main Application Script
// ------------------------------------------------------------------

// --- Firebase SDK Imports ---
// This script uses Firebase for authentication, database, and storage.
// You will need to create a Firebase project and get your configuration details.
// See: https://firebase.google.com/docs/web/setup
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut as firebaseSignOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";

// --- Firebase Configuration ---
// IMPORTANT: Replace the placeholder values below with your own Firebase project's configuration.
// 1. Go to your Firebase project console: https://console.firebase.google.com/
// 2. Create a new project if you don't have one.
// 3. In your project, go to Project Settings (click the gear icon).
// 4. In the "Your apps" card, click the "Web" icon (</>) to add a web app.
// 5. Follow the setup steps, and Firebase will provide you with a `firebaseConfig` object.
// 6. Copy that entire object and paste it here, replacing the placeholder below.
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

if (firebaseConfig.apiKey === "YOUR_API_KEY") {
    alert("CRITICAL: Firebase configuration is missing. Please follow the instructions in app.js to add your Firebase project credentials. The application will not work without it.");
}

// --- Initialize Firebase ---
let app, auth, db, storage;
try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    console.log("Firebase initialized successfully.");
} catch (error) {
    console.error("Error initializing Firebase. Please check your firebaseConfig.", error);
    alert("Could not connect to the backend. Please check the console for errors. Make sure you have replaced the placeholder Firebase config with your own.");
}

// --- DOM Element Selection ---
const authModal = document.getElementById('authModal');
const authForm = document.getElementById('authForm');
const authTitle = document.getElementById('authTitle');
const authSubmit = document.getElementById('authSubmit');
const toggleAuth = document.getElementById('toggleAuth');
const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
const orgNameGroup = document.getElementById('orgNameGroup');
const mainApp = document.getElementById('mainApp');
const navTabs = document.querySelector('.nav-tabs');
const tabPanels = document.querySelectorAll('.tab-panel');
const signOutBtn = document.querySelector('.btn-secondary[onclick="signOut()"]');


// --- App State ---
let isSignUp = false;
let currentUser = null;

// --- Authentication Logic ---

// --- PayPal Integration ---
function renderPayPalButton() {
    paypal.Buttons({
        createSubscription: function(data, actions) {
            return actions.subscription.create({
                'plan_id': 'P-18204570JM156372LNCMXQNY' // Replace with your PayPal Plan ID
            });
        },
        onApprove: async function(data, actions) {
            alert('Subscription successful! Thank you for your support.');
            // Here you would update the user's subscription status in Firestore
            if (currentUser) {
                const userDocRef = doc(db, "users", currentUser.uid);
                await updateDoc(userDocRef, {
                    subscriptionStatus: "active",
                    paypalSubscriptionID: data.subscriptionID
                });
                await loadUserData(); // Refresh user data to show new status
            }
        },
        onError: function(err) {
            console.error("PayPal button error:", err);
            alert("An error occurred with the PayPal transaction. Please try again.");
        }
    }).render('#paypal-button-container-P-18204570JM156372LNCMXQNY');
}


// Listen for auth state changes
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // User is signed in
        currentUser = user;
        await loadUserData();
        await loadQCItems();
        await loadInspections();
        await loadSuppliers();
        await loadProducts();
        if (document.getElementById('adminTab').style.display === 'block') {
            await loadAdminData();
        }
        authModal.style.display = 'none';
        mainApp.style.display = 'block';
        renderPayPalButton(); // Render PayPal button after user logs in
    } else {
        // User is signed out
        currentUser = null;
        mainApp.style.display = 'none';
        authModal.style.display = 'flex';
    }
});

// --- Data Loading ---
async function loadUserData() {
    if (!currentUser) return;
    const userDocRef = doc(db, "users", currentUser.uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
        const userData = userDoc.data();
        document.getElementById('orgName').value = userData.organizationName || 'Your Organization';

        // Handle subscription status display
        const subStatusEl = document.getElementById('subscriptionStatus');
        if (userData.subscriptionStatus === 'trial') {
            const daysLeft = Math.ceil((userData.trialEnds.toDate() - new Date()) / (1000 * 60 * 60 * 24));
            subStatusEl.textContent = `Trial - ${daysLeft > 0 ? daysLeft : 0} days left`;
            subStatusEl.className = 'user-status trial';
        } else if (userData.subscriptionStatus === 'active') {
            subStatusEl.textContent = 'Subscribed';
            subStatusEl.className = 'user-status subscribed';
        } else {
            subStatusEl.textContent = 'Expired';
            subStatusEl.className = 'user-status trial'; // Or a new 'expired' class
        }

        // Show Admin tab if user is an admin
        if (userData.isAdmin) {
            document.getElementById('adminTab').style.display = 'block';
        }

        if (userData.settings) {
            document.getElementById('defaultStandard').value = userData.settings.defaultStandard;
            document.getElementById('notifications').value = userData.settings.notifications;
            document.getElementById('backupFrequency').value = userData.settings.backupFrequency;
            document.getElementById('reportLanguage').value = userData.settings.reportLanguage;
        }

    } else {
        console.log("No user data found in Firestore.");
    }
}


// --- Inspections Tab Logic ---

// Handle File Upload for Inspections
window.handleFileUpload = async (input, tabName) => {
    const file = input.files[0];
    if (!file) return;
    if (!currentUser) {
        alert("You must be logged in to upload files.");
        return;
    }

    const storageRef = ref(storage, `inspections/${currentUser.uid}/${file.name}`);

    try {
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);

        // For now, we just log the URL. A real app might parse the file (e.g., CSV)
        // and add multiple inspection records.
        console.log("File uploaded successfully. URL:", downloadURL);
        alert("File uploaded. In a full implementation, this would parse the file and add records.");

        // As a simple demonstration, let's add one record based on the file name.
        addInspection(file.name);

    } catch (error) {
        console.error("Error uploading file:", error);
        alert("File upload failed. See console for details.");
    }
};


// Add Inspection Record
window.addInspection = async (batchIdFromFile = null) => {
    if (!currentUser) {
        alert("You must be logged in to add records.");
        return;
    }

    const inspection = {
        batchId: batchIdFromFile || document.getElementById('inspectionBatchId').value,
        inspectionType: document.getElementById('inspectionType').value,
        inspector: document.getElementById('inspector').value,
        inspectionDate: document.getElementById('inspectionDate').value,
        result: document.getElementById('inspectionResult').value,
        createdAt: new Date(),
        userId: currentUser.uid
    };

    if (!inspection.batchId || !inspection.inspectionDate) {
        alert("Batch ID and Inspection Date are required.");
        return;
    }

    try {
        await addDoc(collection(db, "inspections"), inspection);
        console.log("Inspection record added.");
        await loadInspections(); // Refresh table
        if (!batchIdFromFile) {
            document.getElementById('inspectionBatchId').value = '';
            document.getElementById('inspector').value = '';
            document.getElementById('inspectionDate').value = '';
        }
    } catch (error) {
        console.error("Error adding inspection: ", error);
        alert("Failed to add inspection record.");
    }
};

// Load Inspection Records
async function loadInspections() {
    if (!currentUser) return;
    const tableBody = document.getElementById('inspectionsTableBody');
    tableBody.innerHTML = '';

    const q = query(collection(db, "inspections"), where("userId", "==", currentUser.uid));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
        const item = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.batchId}</td>
            <td>${item.inspectionType}</td>
            <td>${item.inspector}</td>
            <td>${item.inspectionDate}</td>
            <td>${item.result}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteInspection('${doc.id}')">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Delete Inspection Record
window.deleteInspection = async (itemId) => {
    if (!confirm("Are you sure you want to delete this inspection record?")) return;
    try {
        await deleteDoc(doc(db, "inspections", itemId));
        await loadInspections();
    } catch (error) {
        console.error("Error deleting inspection:", error);
    }
};


// --- Suppliers Tab Logic ---
window.addSupplier = async () => {
    if (!currentUser) return;
    const supplier = {
        name: document.getElementById('supplierName').value,
        contact: document.getElementById('supplierContact').value,
        email: document.getElementById('supplierEmail').value,
        phone: document.getElementById('supplierPhone').value,
        rating: document.getElementById('supplierRating').value,
        certification: document.getElementById('supplierCertification').value,
        createdAt: new Date(),
        userId: currentUser.uid
    };
    if (!supplier.name) {
        alert("Supplier Name is required.");
        return;
    }
    try {
        await addDoc(collection(db, "suppliers"), supplier);
        await loadSuppliers();
        document.getElementById('supplierName').value = '';
        document.getElementById('supplierContact').value = '';
        document.getElementById('supplierEmail').value = '';
        document.getElementById('supplierPhone').value = '';
    } catch (e) {
        console.error("Error adding supplier: ", e);
    }
};

async function loadSuppliers() {
    if (!currentUser) return;
    const tableBody = document.getElementById('suppliersTableBody');
    tableBody.innerHTML = '';
    const q = query(collection(db, "suppliers"), where("userId", "==", currentUser.uid));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
        const item = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.contact}</td>
            <td>${item.email}</td>
            <td>${item.rating}</td>
            <td>${item.certification}</td>
            <td><button class="btn btn-danger btn-sm" onclick="deleteSupplier('${doc.id}')">Delete</button></td>
        `;
        tableBody.appendChild(row);
    });
}

window.deleteSupplier = async (itemId) => {
    if (!confirm("Are you sure you want to delete this supplier?")) return;
    try {
        await deleteDoc(doc(db, "suppliers", itemId));
        await loadSuppliers();
    } catch (e) {
        console.error("Error deleting supplier: ", e);
    }
};


// --- Products Tab Logic ---
window.addProduct = async () => {
    if (!currentUser) return;
    const product = {
        name: document.getElementById('productName').value,
        code: document.getElementById('productCode').value,
        category: document.getElementById('productCategory').value,
        standard: document.getElementById('productStandard').value,
        frequency: document.getElementById('testingFrequency').value,
        status: document.getElementById('productStatus').value,
        createdAt: new Date(),
        userId: currentUser.uid
    };
    if (!product.name || !product.code) {
        alert("Product Name and Code are required.");
        return;
    }
    try {
        await addDoc(collection(db, "products"), product);
        await loadProducts();
        document.getElementById('productName').value = '';
        document.getElementById('productCode').value = '';
        document.getElementById('productCategory').value = '';
    } catch (e) {
        console.error("Error adding product: ", e);
    }
};

async function loadProducts() {
    if (!currentUser) return;
    const tableBody = document.getElementById('productsTableBody');
    tableBody.innerHTML = '';
    const q = query(collection(db, "products"), where("userId", "==", currentUser.uid));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
        const item = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.code}</td>
            <td>${item.category}</td>
            <td>${item.standard}</td>
            <td>${item.status}</td>
            <td><button class="btn btn-danger btn-sm" onclick="deleteProduct('${doc.id}')">Delete</button></td>
        `;
        tableBody.appendChild(row);
    });
}

window.deleteProduct = async (itemId) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
        await deleteDoc(doc(db, "products", itemId));
        await loadProducts();
    } catch (e) {
        console.error("Error deleting product: ", e);
    }
};


// --- Settings Tab Logic ---
window.saveSettings = async () => {
    if (!currentUser) return;
    const settings = {
        defaultStandard: document.getElementById('defaultStandard').value,
        notifications: document.getElementById('notifications').value,
        backupFrequency: document.getElementById('backupFrequency').value,
        reportLanguage: document.getElementById('reportLanguage').value
    };
    try {
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, { settings: settings });
        alert("Settings saved successfully!");
    } catch (e) {
        console.error("Error saving settings: ", e);
        alert("Failed to save settings.");
    }
};



// --- Admin Panel Logic ---
async function loadAdminData() {
    const usersCollection = collection(db, "users");
    const userSnapshot = await getDocs(usersCollection);
    const users = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Update stats
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('activeSubscriptions').textContent = users.filter(u => u.subscriptionStatus === 'active').length;
    document.getElementById('trialUsers').textContent = users.filter(u => u.subscriptionStatus === 'trial').length;

    // Populate user table
    const tableBody = document.getElementById('adminUsersTable');
    tableBody.innerHTML = '';
    users.forEach(user => {
        const row = document.createElement('tr');
        const trialEndDate = user.trialEnds ? user.trialEnds.toDate().toLocaleDateString() : 'N/A';
        row.innerHTML = `
            <td>${user.email}</td>
            <td>${user.organizationName}</td>
            <td>${user.subscriptionStatus}</td>
            <td>${trialEndDate}</td>
            <td><button class="btn btn-secondary btn-sm">Manage</button></td>
        `;
        tableBody.appendChild(row);
    });
}

window.adminUserAction = async () => {
    const email = document.getElementById('adminUserEmail').value;
    const action = document.getElementById('adminAction').value;

    if (!email) {
        alert("Please enter a user email.");
        return;
    }

    alert(`This is a placeholder for a full admin backend. To implement this, you would typically use Firebase Cloud Functions to securely manage users. For example, to delete a user, you'd call a function that verifies admin privileges and then uses the Firebase Admin SDK to perform the action.`);

    // Example of how you might implement this with a Cloud Function (for demonstration)
    console.log(`
        // --- Example Cloud Function (functions/index.js) ---
        const functions = require('firebase-functions');
        const admin = require('firebase-admin');
        admin.initializeApp();

        exports.performAdminAction = functions.https.onCall(async (data, context) => {
            // 1. Check if the calling user is an admin
            const callerUid = context.auth.uid;
            const callerDoc = await admin.firestore().collection('users').doc(callerUid).get();
            if (!callerDoc.data().isAdmin) {
                throw new functions.https.HttpsError('permission-denied', 'Only admins can perform this action.');
            }

            // 2. Find the target user by email
            const targetUser = await admin.auth().getUserByEmail(data.email);

            // 3. Perform the action
            switch (data.action) {
                case 'deleteUser':
                    await admin.auth().deleteUser(targetUser.uid);
                    await admin.firestore().collection('users').doc(targetUser.uid).delete();
                    return { message: 'User deleted successfully.' };
                // Add other cases for extending trials, etc.
                default:
                    throw new functions.https.HttpsError('invalid-argument', 'Unknown action.');
            }
        });
    `);
};


// --- Reporting and Exporting Logic ---

function convertToCSV(data) {
    const headers = Object.keys(data[0]);
    const rows = data.map(obj => headers.map(header => JSON.stringify(obj[header])).join(','));
    return [headers.join(','), ...rows].join('\r\n');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

window.exportQCData = async () => {
    if (!currentUser) return;
    const q = query(collection(db, "qc-items"), where("userId", "==", currentUser.uid));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map(doc => doc.data());
    if (data.length === 0) {
        alert("No data to export.");
        return;
    }
    const csv = convertToCSV(data);
    downloadCSV(csv, 'qc_data.csv');
};

window.generateReport = () => {
    // This is a placeholder for a more complex report generation logic
    const reportType = document.getElementById('reportType').value;
    const reportPreview = document.getElementById('reportPreview');
    const reportContent = document.getElementById('reportContent');

    reportContent.innerHTML = `<h3>${reportType}</h3><p>Report generated on ${new Date().toLocaleDateString()}.</p><p>This is a preview of the report. The PDF download will contain the full data.</p>`;
    reportPreview.style.display = 'block';
};

window.downloadPDF = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const reportType = document.getElementById('reportType').value;
    const orgName = document.getElementById('orgName').value;

    doc.text(`${orgName} - ${reportType}`, 14, 16);
    doc.setFontSize(10);
    doc.text(`Report generated on: ${new Date().toLocaleString()}`, 14, 22);

    // This is a placeholder. A real implementation would fetch data
    // based on the report type and create a table.
    const tableData = [
        ["ID", "Name", "Status", "Date"],
        ["QC-001", "Material Check", "Pass", "2024-01-15"],
        ["QC-002", "Product Inspection", "Fail", "2024-01-16"],
    ];

    doc.autoTable({
        startY: 30,
        head: [['ID', 'Name', 'Status', 'Date']],
        body: tableData,
    });

    doc.save(`${reportType.replace(/\s/g, '_').toLowerCase()}_report.pdf`);
};

window.exportAllData = async () => {
    if (!currentUser) return;
    const collectionsToExport = ["qc-items", "inspections", "suppliers", "products"];
    const allData = {};

    for (const coll of collectionsToExport) {
        const q = query(collection(db, coll), where("userId", "==", currentUser.uid));
        const snapshot = await getDocs(q);
        allData[coll] = snapshot.docs.map(doc => doc.data());
    }

    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'qc_system_full_export.json');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

window.resetSystem = () => {
    if (confirm("DANGER: Are you sure you want to delete all your data? This action is irreversible.")) {
        if (confirm("Please confirm a second time. This will permanently delete all QC items, inspections, suppliers, and products associated with your account.")) {
            alert("This is a placeholder for a full data-deletion backend. To implement this, you would use a Firebase Cloud Function to securely delete all of a user's data from all collections.");
            console.log("To implement this, you would call a Cloud Function that deletes all documents where `userId` matches the current user's UID from each collection.");
        }
    }
};


// --- Quality Control (QC) Tab Logic ---

// Add QC Item
window.addQCItem = async () => {
    if (!currentUser) {
        alert("You must be logged in to add items.");
        return;
    }

    const qcItem = {
        itemName: document.getElementById('qcItemName').value,
        category: document.getElementById('qcCategory').value,
        priority: document.getElementById('qcPriority').value,
        assignedTo: document.getElementById('qcAssignedTo').value,
        dueDate: document.getElementById('qcDueDate').value,
        status: document.getElementById('qcStatus').value,
        description: document.getElementById('qcDescription').value,
        createdAt: new Date(),
        userId: currentUser.uid // Link item to user
    };

    if (!qcItem.itemName || !qcItem.dueDate) {
        alert("Item Name and Due Date are required.");
        return;
    }

    try {
        const docRef = await addDoc(collection(db, "qc-items"), qcItem);
        console.log("QC Item added with ID: ", docRef.id);
        await loadQCItems(); // Refresh the table
        // Clear form fields
        document.getElementById('qcItemName').value = '';
        document.getElementById('qcAssignedTo').value = '';
        document.getElementById('qcDueDate').value = '';
        document.getElementById('qcDescription').value = '';
    } catch (error) {
        console.error("Error adding QC item: ", error);
        alert("Failed to add QC item. See console for details.");
    }
};

// Load and Display QC Items
async function loadQCItems() {
    if (!currentUser) return;
    const qcTableBody = document.getElementById('qcTableBody');
    qcTableBody.innerHTML = ''; // Clear existing rows

    const q = query(collection(db, "qc-items"), where("userId", "==", currentUser.uid));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
        const item = doc.data();
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.itemName}</td>
            <td>${item.category}</td>
            <td>${item.priority}</td>
            <td>${item.assignedTo}</td>
            <td>${item.dueDate}</td>
            <td>${item.status}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteQCItem('${doc.id}')">Delete</button>
            </td>
        `;
        qcTableBody.appendChild(row);
    });
}

// Delete QC Item
window.deleteQCItem = async (itemId) => {
    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }
    try {
        await deleteDoc(doc(db, "qc-items", itemId));
        console.log("QC Item deleted successfully.");
        await loadQCItems(); // Refresh the table
    } catch (error) {
        console.error("Error deleting QC item: ", error);
        alert("Failed to delete item. See console for details.");
    }
};

// Toggle between Sign In and Sign Up
toggleAuth.addEventListener('click', () => {
    isSignUp = !isSignUp;
    authTitle.textContent = isSignUp ? 'Create New Account' : 'Sign In to QC Management System';
    authSubmit.textContent = isSignUp ? 'Create Account' : 'Sign In';
    toggleAuth.textContent = isSignUp ? 'Already have an account? Sign In' : 'Create New Account';
    confirmPasswordGroup.style.display = isSignUp ? 'block' : 'none';
    orgNameGroup.style.display = isSignUp ? 'block' : 'none';
});

// Handle Auth Form Submission
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;

    try {
        if (isSignUp) {
            // --- Sign Up ---
            const confirmPassword = document.getElementById('confirmPassword').value;
            const orgName = document.getElementById('orgNameInput').value;
            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }
            if (!orgName) {
                alert("Please enter your organization name.");
                return;
            }

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Create user profile in Firestore
            await setDoc(doc(db, "users", user.uid), {
                email: user.email,
                organizationName: orgName,
                subscriptionStatus: "trial",
                trialEnds: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30-day trial
                isAdmin: false // Default role
            });
            console.log("User created and profile saved.");

        } else {
            // --- Sign In ---
            await signInWithEmailAndPassword(auth, email, password);
            console.log("User signed in.");
        }
    } catch (error) {
        console.error("Authentication error:", error);
        alert(`Error: ${error.message}`);
    }
});

// Sign Out Function
window.signOut = async () => {
    try {
        await firebaseSignOut(auth);
        console.log("User signed out.");
    } catch (error) {
        console.error("Sign out error:", error);
        alert(`Error signing out: ${error.message}`);
    }
};


// --- UI Shell Logic ---

// Tab Switching
navTabs.addEventListener('click', (e) => {
    if (e.target.classList.contains('tab-btn')) {
        // Deactivate all tabs
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        // Hide all panels
        tabPanels.forEach(panel => panel.classList.add('hidden'));

        // Activate clicked tab
        const tab = e.target;
        tab.classList.add('active');

        // Show corresponding panel
        const tabName = tab.dataset.tab;
        const panelToShow = document.getElementById(tabName);
        if (panelToShow) {
            panelToShow.classList.remove('hidden');
        }
    }
});

// --- WordPress Integration Notes ---
// To use this on a WordPress site, you can:
// 1. Upload this file ('app.js') and 'index.html' to your server.
// 2. Create a new page on your WordPress site.
// 3. Switch to the "Text" or "HTML" editor and paste the entire content of 'index.html'.
// 4. Make sure the src attribute in the script tag points to the correct location of your 'app.js' file.
//    <script src="path/to/your/app.js" type="module"></script>
// 5. Alternatively, you can use a WordPress plugin like "Insert HTML Snippet" or "Code Embed"
//    to add the HTML and JavaScript to your page more easily.
// 6. For a more robust integration, you could create a custom WordPress theme or plugin that
//    enqueues this script and its associated styles properly.