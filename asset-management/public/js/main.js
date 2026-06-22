// Main JavaScript for Asset Management System

// Document Ready
document.addEventListener("DOMContentLoaded", function () {
  initializeUI();
  setupEventListeners();
});

// Initialize UI Elements
function initializeUI() {
  const currentPath = window.location.pathname;
  let exactMatchFound = false;

  // First check for exact match
  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPath) {
      link.classList.add("active");
      exactMatchFound = true;
    } else {
      link.classList.remove("active");
    }
  });

  // If no exact match, fallback to prefix matching (e.g. /employees/add matches /employees)
  if (!exactMatchFound) {
    let bestMatch = null;
    let maxLen = 0;
    document.querySelectorAll(".nav-link").forEach((link) => {
      const href = link.getAttribute("href");
      if (href && href !== "/" && currentPath.startsWith(href + "/")) {
        if (href.length > maxLen) {
          maxLen = href.length;
          bestMatch = link;
        }
      }
    });
    if (bestMatch) {
      bestMatch.classList.add("active");
    }
  }

  // Initialize tooltips
  initializeTooltips();
}

// Setup Event Listeners
function setupEventListeners() {
  // Form submission handlers
  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", function (e) {
      // Add any global form validation here
    });
  });

  // Alert dismiss handlers
  document.querySelectorAll('[data-bs-dismiss="alert"]').forEach((btn) => {
    btn.addEventListener("click", function () {
      const alert = this.closest(".alert");
      if (alert) {
        alert.style.display = "none";
      }
    });
  });
}

// Initialize Bootstrap Tooltips
function initializeTooltips() {
  const tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]'),
  );
  tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });
}

// Show Success Message
function showSuccessMessage(message) {
  showAlert(message, "success");
}

// Show Error Message
function showErrorMessage(message) {
  showAlert(message, "danger");
}

// Show Alert
function showAlert(message, type = "info") {
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
  alertDiv.setAttribute("role", "alert");
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  const container = document.querySelector("main");
  if (container) {
    container.insertBefore(alertDiv, container.firstChild);
  }

  // Auto dismiss after 5 seconds
  setTimeout(() => {
    alertDiv.style.display = "none";
  }, 5000);
}

// Validate Email
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Validate Phone
function validatePhone(phone) {
  const re = /^[\d\s\-\+\(\)]+$/;
  return re.test(phone) && phone.replace(/\D/g, "").length >= 10;
}

// Format Currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

// Format Date
function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString("en-IN");
}

// Confirm Delete
function confirmDelete(message = "Are you sure you want to delete this item?") {
  return confirm(message);
}

// AJAX Error Handler
function handleAjaxError(error) {
  console.error("AJAX Error:", error);
  showErrorMessage("An error occurred. Please try again.");
}

// Get CSRF Token (if needed)
function getCsrfToken() {
  return (
    document
      .querySelector('meta[name="csrf-token"]')
      ?.getAttribute("content") || ""
  );
}

// DataTables Default Configuration
jQuery.fn.dataTable.ext.classes = {
  sWrapper: "dataTables_wrapper dt-bootstrap5",
  sFilterInput: "form-control form-control-sm",
  sLengthSelect: "form-select form-select-sm",
};

// Export to CSV
function exportTableToCSV(filename, tableId) {
  const table = document.getElementById(tableId);
  if (!table) return;

  let csv = [];
  const rows = table.querySelectorAll("tr");

  rows.forEach((row) => {
    const cells = row.querySelectorAll("td, th");
    const rowData = [];
    cells.forEach((cell, index) => {
      if (index < cells.length - 1) {
        // Skip last column (actions)
        rowData.push('"' + cell.innerText.replace(/"/g, '""') + '"');
      }
    });
    csv.push(rowData.join(","));
  });

  downloadCSV(csv.join("\n"), filename);
}

// Download CSV File
function downloadCSV(csv, filename) {
  const element = document.createElement("a");
  element.setAttribute(
    "href",
    "data:text/csv;charset=utf-8," + encodeURIComponent(csv),
  );
  element.setAttribute("download", filename);
  element.style.display = "none";
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

// Print Page
function printPage() {
  window.print();
}

// Show Loading Spinner
function showSpinner(message = "Loading...") {
  const spinnerDiv = document.createElement("div");
  spinnerDiv.className = "spinner-border text-primary";
  spinnerDiv.setAttribute("role", "status");
  spinnerDiv.innerHTML = '<span class="visually-hidden">' + message + "</span>";
  return spinnerDiv;
}

// Utility: Debounce Function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Utility: Throttle Function
function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
