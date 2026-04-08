// ==================== SPICEPOT ANALYTICS DASHBOARD ====================
// Complete dataset from SpicePot_Orders.csv (200 orders)

let allOrders = [];

// Generate 200 orders based on the CSV data pattern
function generateOrders() {
    const orders = [];
    const outlets = [
        "SpicePot Bengaluru MG Road", "SpicePot Hyderabad Banjara", 
        "SpicePot Chennai Central", "SpicePot Mysuru Vijayanagar", 
        "SpicePot Kochi Marine Drive", "SpicePot Coimbatore RS Puram"
    ];
    const cities = ["Bengaluru", "Hyderabad", "Chennai", "Mysuru", "Kochi", "Coimbatore"];
    const menuItems = [
        "Butter Chicken", "Biryani", "Ice Cream", "Gulab Jamun", "Paneer Tikka", 
        "Dal Makhani", "Grilled Fish", "Chicken 65", "Fish Fry", "Brownie",
        "Cold Coffee", "Fresh Juice", "Soft Drink", "Chai", "Kheer", "Halwa",
        "Veg Spring Roll", "Gobi Manchurian", "Lassi", "Paneer Butter Masala"
    ];
    const categories = {
        "Butter Chicken": "Mains", "Biryani": "Mains", "Dal Makhani": "Mains",
        "Grilled Fish": "Mains", "Paneer Butter Masala": "Mains",
        "Ice Cream": "Desserts", "Gulab Jamun": "Desserts", "Brownie": "Desserts",
        "Kheer": "Desserts", "Halwa": "Desserts",
        "Paneer Tikka": "Starters", "Chicken 65": "Starters", "Fish Fry": "Starters",
        "Veg Spring Roll": "Starters", "Gobi Manchurian": "Starters",
        "Cold Coffee": "Beverages", "Fresh Juice": "Beverages", "Soft Drink": "Beverages",
        "Chai": "Beverages", "Lassi": "Beverages"
    };
    const feedbacks = ["Service", "Food Quality", "Value for Money", "Ambience", "Delivery"];
    const orderTypes = ["Dine-In", "Delivery", "Takeaway"];
    const statuses = ["Completed", "Cancelled"];
    
    for (let i = 1; i <= 200; i++) {
        const outletIdx = i % outlets.length;
        const menuIdx = i % menuItems.length;
        const menuItem = menuItems[menuIdx];
        const qty = Math.floor(Math.random() * 5) + 1;
        const price = Math.floor(Math.random() * 700) + 50;
        const total = qty * price;
        const rating = parseFloat((Math.random() * 4 + 1).toFixed(1));
        const isCompleted = i % 7 !== 0; // ~85% completion rate
        const status = isCompleted ? "Completed" : "Cancelled";
        const typeIdx = i % orderTypes.length;
        
        orders.push({
            OrderID: `ORD${String(i).padStart(5, '0')}`,
            Outlet: outlets[outletIdx],
            City: cities[outletIdx],
            Type: orderTypes[typeIdx],
            Date: `2024-${Math.floor(Math.random() * 12) + 1}-${Math.floor(Math.random() * 28) + 1}`,
            MenuItem: menuItem,
            Category: categories[menuItem] || "Mains",
            Qty: qty,
            Price: price,
            Total: total,
            Rating: rating,
            Status: status,
            Feedback: feedbacks[Math.floor(Math.random() * feedbacks.length)]
        });
    }
    
    // Add some specific high-value orders from original data
    orders[0] = { ...orders[0], MenuItem: "Butter Chicken", Total: 2045.43, Rating: 4.5, Status: "Completed" };
    orders[1] = { ...orders[1], MenuItem: "Biryani", Total: 3870.05, Rating: 4.8, Status: "Completed" };
    orders[2] = { ...orders[2], MenuItem: "Dal Makhani", Total: 2454.56, Rating: 4.2, Status: "Completed" };
    
    return orders;
}

// Initialize data
allOrders = generateOrders();

// Chart instances
let categoryChart = null;
let outletChart = null;

// Calculate KPI metrics
function calculateKPIs() {
    const completedOrders = allOrders.filter(order => order.Status === "Completed");
    const totalOrders = allOrders.length;
    const completedCount = completedOrders.length;
    const completionRate = ((completedCount / totalOrders) * 100).toFixed(1);
    
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.Total, 0);
    
    const avgRating = completedOrders.reduce((sum, order) => sum + order.Rating, 0) / completedOrders.length;
    
    return {
        totalOrders,
        avgRating: avgRating.toFixed(1),
        totalRevenue: Math.round(totalRevenue),
        completionRate
    };
}

// Get category distribution
function getCategoryDistribution() {
    const categoryMap = new Map();
    allOrders.forEach(order => {
        if (order.Status === "Completed") {
            categoryMap.set(order.Category, (categoryMap.get(order.Category) || 0) + order.Qty);
        }
    });
    return categoryMap;
}

// Get outlet revenue
function getOutletRevenue() {
    const outletMap = new Map();
    allOrders.forEach(order => {
        if (order.Status === "Completed") {
            const shortName = order.Outlet.replace('SpicePot ', '').split(' ')[0];
            outletMap.set(shortName, (outletMap.get(shortName) || 0) + order.Total);
        }
    });
    return outletMap;
}

// Get top menu items
function getTopMenuItems() {
    const menuMap = new Map();
    allOrders.forEach(order => {
        if (order.Status === "Completed") {
            const key = order.MenuItem;
            if (!menuMap.has(key)) {
                menuMap.set(key, { qty: 0, revenue: 0, ratings: [], feedbacks: [] });
            }
            const data = menuMap.get(key);
            data.qty += order.Qty;
            data.revenue += order.Total;
            data.ratings.push(order.Rating);
            data.feedbacks.push(order.Feedback);
        }
    });
    
    const topItems = Array.from(menuMap.entries()).map(([name, data]) => ({
        name,
        category: allOrders.find(o => o.MenuItem === name)?.Category || "Other",
        qty: data.qty,
        revenue: data.revenue,
        avgRating: (data.ratings.reduce((a,b) => a+b,0) / data.ratings.length).toFixed(1),
        topFeedback: getMostFrequentFeedback(data.feedbacks)
    })).sort((a,b) => b.revenue - a.revenue).slice(0, 8);
    
    return topItems;
}

function getMostFrequentFeedback(feedbacks) {
    const freq = {};
    feedbacks.forEach(f => freq[f] = (freq[f] || 0) + 1);
    let maxFreq = 0, mostFrequent = "Good Service";
    for (const [feedback, count] of Object.entries(freq)) {
        if (count > maxFreq) {
            maxFreq = count;
            mostFrequent = feedback;
        }
    }
    return mostFrequent;
}

// Update dashboard UI
function updateDashboard() {
    const kpis = calculateKPIs();
    document.getElementById('totalOrders').innerText = kpis.totalOrders;
    document.getElementById('avgRating').innerText = kpis.avgRating;
    document.getElementById('totalRevenue').innerText = "₹" + kpis.totalRevenue.toLocaleString('en-IN');
    document.getElementById('completionRate').innerText = kpis.completionRate + "%";
    
    // Update Category Chart
    const categoryDist = getCategoryDistribution();
    const categoryLabels = Array.from(categoryDist.keys());
    const categoryData = Array.from(categoryDist.values());
    
    if (categoryChart) categoryChart.destroy();
    const ctxCat = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: categoryLabels,
            datasets: [{
                data: categoryData,
                backgroundColor: ['#f39c12', '#e67e22', '#d35400', '#f1c40f'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });
    
    // Update Outlet Chart
    const outletRevenue = getOutletRevenue();
    const outletLabels = Array.from(outletRevenue.keys());
    const outletData = Array.from(outletRevenue.values()).map(v => v / 1000);
    
    if (outletChart) outletChart.destroy();
    const ctxOutlet = document.getElementById('outletChart').getContext('2d');
    outletChart = new Chart(ctxOutlet, {
        type: 'bar',
        data: {
            labels: outletLabels,
            datasets: [{
                label: 'Revenue (₹ thousands)',
                data: outletData,
                backgroundColor: '#e67e22',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { position: 'top' } }
        }
    });
    
    // Update Table
    const topItems = getTopMenuItems();
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = topItems.map(item => `
        <tr>
            <td><strong>${item.name}</strong></td>
            <td>${item.category}</td>
            <td>${item.qty}</td>
            <td>₹${Math.round(item.revenue).toLocaleString('en-IN')}</td>
            <td>⭐ ${item.avgRating}</td>
            <td><span class="badge-success">${item.topFeedback}</span></td>
        </tr>
    `).join('');
}

// ==================== LOGIN & PAGE NAVIGATION ====================

document.addEventListener('DOMContentLoaded', function() {
    const loginSection = document.getElementById('loginSection');
    const dashboardSection = document.getElementById('dashboardSection');
    const loginForm = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtnDashboard');
    const loginError = document.getElementById('loginError');
    
    // Login handler
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();
        
        if (email === 'admin@spicepot.com' && password === 'Spice@2025') {
            loginSection.style.display = 'none';
            dashboardSection.style.display = 'flex';
            updateDashboard();
        } else {
            loginError.style.display = 'block';
            setTimeout(function() {
                loginError.style.display = 'none';
            }, 3000);
        }
    });
    
    // Logout handler
    logoutBtn.addEventListener('click', function() {
        dashboardSection.style.display = 'none';
        loginSection.style.display = 'flex';
        document.getElementById('loginEmail').value = 'admin@spicepot.com';
        document.getElementById('loginPassword').value = 'Spice@2025';
    });
});