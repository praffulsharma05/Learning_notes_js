// const products = [
//   { id: "p1", name: "Mechanical Keyboard", category: "electronics", price: 120, rating: 4.7, inStock: true,  tags: ["wireless", "rgb"] },
//   { id: "p2", name: "Ergonomic Mouse",     category: "electronics", price: 65,  rating: 4.5, inStock: true,  tags: ["wireless"] },
//   { id: "p3", name: "Standing Desk",       category: "furniture",   price: 450, rating: 4.8, inStock: false, tags: ["office"] },
//   { id: "p4", name: "USB-C Hub",           category: "electronics", price: 45,  rating: 4.1, inStock: true,  tags: ["portable"] },
//   { id: "p5", name: "Desk Lamp",           category: "furniture",   price: 55,  rating: 4.6, inStock: true,  tags: ["led", "office"] },
// ];

// function filterProducts(items, criteria = {}) {
//   const {
//     category,
//     minPrice = 0,
//     maxPrice = Infinity,
//     minRating = 0,
//     onlyInStock = false,
//     requiredTags = [],
//     search = "",
//     sortBy = "price-asc",
//   } = criteria;

//   const query = search.trim().toLowerCase();

//   const filtered = items.filter((item) => {
//     if (category && item.category !== category) return false;
//     if (onlyInStock && !item.inStock) return false;
//     if (item.price < minPrice || item.price > maxPrice) return false;
//     if (item.rating < minRating) return false;
//     if (requiredTags.length && !requiredTags.every((t) => item.tags.includes(t))) return false;
//     if (query && !item.name.toLowerCase().includes(query)) return false;
//     return true;
//   });

//   const sorters = {
//     "price-asc":  (a, b) => a.price - b.price,
//     "price-desc": (a, b) => b.price - a.price,
//     "rating":     (a, b) => b.rating - a.rating,
//   };

//   return sorters[sortBy] ? [...filtered].sort(sorters[sortBy]) : filtered;
// } 
// const results = filterProducts(products, {
//   category: "electronics",
//   maxPrice: 150,
//   minRating: 4.4,
//   onlyInStock: true,
//   requiredTags: ["wireless"],
//   sortBy: "rating",
// });

// // Summary with reduce: count & total value of matched items
// const summary = results.reduce(
//   (acc, item) => ({
//     count: acc.count + 1,
//     totalValue: acc.totalValue + item.price,
//   }),
//   { count: 0, totalValue: 0 }
// );

// ============================================================================
// 1. EVENT LOOP (Theory + localhost:5000/api/employees Example)
// ============================================================================
/*
THEORY:
JavaScript is single-threaded (one Call Stack), meaning it executes one
synchronous operation at a time. Concurrency is achieved via the Event Loop:

1. Call Stack: Executes synchronous code frame by frame (LIFO).
2. Web APIs / Node APIs: Handle async work off the main thread (fetch, setTimeout, DOM events).
3. Microtask Queue (HIGH priority): Promise callbacks (.then/.catch/.finally),
   queueMicrotask(), MutationObserver, async/await continuations.
4. Macrotask / Callback Queue (LOWER priority): setTimeout, setInterval,
   I/O callbacks, UI rendering / DOM event callbacks.

EXECUTION ORDER RULE:
  1. Run all synchronous code on the Call Stack until empty.
  2. Drain the ENTIRE Microtask Queue (including any new microtasks queued during draining).
  3. Pick ONE Macrotask from the Macrotask Queue and run it.
  4. Repeat step 2 & 3 (browser may repaint between macrotasks).
*/

// const EMPLOYEES_API = "http://localhost:5000/api/employees";
// function demonstrateEventLoop(){
//     console.log("1. start fetching");
//     setTimeout(()=> {
//         console.log("4. Macrotask setTimeOut");
//     },0);
//     Promise.resolve().then(()=>{
//         console.log("4. MacroTask");
        
//     },0);
//     Promise.resolve().then(()=>{
//         console.log("3. microtask");
        
//     });
//     fetch(EMPLOYEES_API).then((res)=>res.json()).then(({data})=>{
//         console.log( `5. [Async Microtask] Loaded ${data.employees.length} employees across ${data.departments.length} departments`);
//     }).catch((err)=> {
//         console.log("[Async Microtask] API unreachable ");
        
//     })
// }
// demonstrateEventLoop()
// function demonstrateEventLoop() {
//   console.log("1. [Sync] Start fetching employees");

//   setTimeout(() => {
//     console.log("4. [Macrotask] setTimeout callback ran");
//   }, 0);

//   Promise.resolve().then(() => {
//     console.log("3. [Microtask] Promise.then ran BEFORE setTimeout(0)");
//   });

//   // Network I/O (fetch) resolves in a microtask once the HTTP response arrives
//   // Expected API shape: { success: true, data: { employees: [...], departments: [...] } }
//   fetch(EMPLOYEES_API)
//     .then((res) => res.json())
//     .then(({ data }) => {
//       console.log(
//         `5. [Async Microtask] Loaded ${data.employees.length} employees across ${data.departments.length} departments`
//       );
//     })
//     .catch((err) => {
//       console.log("5. [Async Microtask] API unreachable (expected if server is off):", err.message);
//     });

//   console.log("2. [Sync] Call stack finished");
// }
// demonstrateEventLoop();

// Expected sync/micro/macro order: 1 -> 2 -> 3 -> 4 -> (5 when network resolves)


// // ============================================================================
// // 2. EVENT DELEGATION (Theory + Employee List Example)
// // ============================================================================
// /*
// THEORY:
// Event Delegation leverages Event Bubbling: instead of attaching individual
// event listeners to every child element (e.g. 500 employee rows), you attach
// ONE listener to a shared parent container and inspect `event.target`.

// WHY USE IT:
// - Lower memory footprint (1 listener vs N listeners).
// - Works automatically for dynamically added/filtered elements (e.g. search results
//   returned from http://localhost:5000/api/employees).
// - Cleaner setup/teardown.
// */

// function setupEmployeeListDelegation(containerSelector = "#employee-list") {
//   if (typeof document === "undefined") return;

//   const container = document.querySelector(containerSelector);
//   if (!container) return;

//   // Single listener handles all clicks inside #employee-list
//   container.addEventListener("click", async (event) => {
//     const deleteBtn = event.target.closest("[data-action='delete']");
//     const card = event.target.closest("[data-employee-id]");

//     if (!card) return;
//     const employeeId = card.dataset.employeeId;

//     if (deleteBtn) {
//       // Example: DELETE /api/employees/:id
//       try {
//         const res = await fetch(`${EMPLOYEES_API}/${employeeId}`, { method: "DELETE" });
//         if (res.ok) card.remove();
//       } catch (err) {
//         console.error("Failed to delete employee:", err);
//       }
//       return;
//     }

//     // Otherwise, select/inspect the clicked employee card
//     console.log(`Selected employee ID: ${employeeId}`);
//   });
// }


// // ============================================================================
// // 3. CURRYING (Theory + Employee API Query Builder & Filters)
// // ============================================================================
// /*
// THEORY:
// Currying transforms a function taking multiple arguments f(a, b, c) into a
// sequence of unary functions f(a)(b)(c). Each call returns a new function that
// remembers previous arguments via closures.

// WHY USE IT:
// - Partial application / configuration reuse (e.g. fix base URL, vary endpoint/params).
// - Clean function composition for data pipelines.
// */

// // Curried API URL builder
// const buildApiUrl = (baseUrl) => (endpoint) => (queryParams = {}) => {
//   const url = new URL(endpoint, baseUrl);
//   Object.entries(queryParams).forEach(([key, value]) => {
//     if (value !== undefined && value !== null && value !== "") {
//       url.searchParams.set(key, String(value));
//     }
//   });
//   return url.toString();
// };

// // Partially apply base URL and endpoint for our Employees API
// const buildEmployeesUrl = buildApiUrl("http://localhost:5000")("/api/employees");
// // Example usage:
// // buildEmployeesUrl({ search: "alice", department: "engineering" })
// // -> "http://localhost:5000/api/employees?search=alice&department=engineering"

// // Curried predicate for client-side employee filtering (matches API fields)
// const filterByField = (field) => (expectedValue) => (employees) =>
//   employees.filter(
//     (emp) => String(emp[field] ?? "").toLowerCase() === String(expectedValue).toLowerCase()
//   );

// const filterByDepartmentId = filterByField("department_id");
// const filterITEmployees = filterByDepartmentId(2); // department_id 2 = IT (Delhi)
// const filterHREmployees = filterByDepartmentId(1); // department_id 1 = HR (Jaipur)

// // Curried numeric salary threshold filter (API returns salary as string e.g. "45000.00")
// const filterByMinSalary = (minSalary) => (employees) =>
//   employees.filter((emp) => Number(emp.salary) >= minSalary);

// // Helper to map department_id -> { department_name, location }
// const createDepartmentLookup = (departments = []) =>
//   new Map(departments.map((d) => [d.department_id, d]));


// // ============================================================================
// // 4. DEBOUNCING & THROTTLING (Theory + Custom Algorithms)
// // ============================================================================
// /*
// THEORY:
// Both control how often a high-frequency function executes (scroll, resize, input):

// - DEBOUNCING: Delays execution until `delay` ms have elapsed *since the last call*.
//   Every new call resets the timer.
//   Use cases: Search-as-you-type API calls, window resize final layout recalculation,
//   auto-saving form drafts.

// - THROTTLING: Guarantees execution at most once every `limit` ms, no matter how
//   many times the event fires.
//   Use cases: Scroll progress indicators, mousemove tracking, rate-limiting clicks.
// */

// /**
//  * Custom Debounce Algorithm (supports trailing edge, optional leading edge, and .cancel())
//  * @param {Function} fn - Function to debounce
//  * @param {number} delay - Wait time in ms
//  * @param {Object} options - { leading: boolean }
//  */
// function debounce(fn, delay = 300, { leading = false } = {}) {
//   let timerId = null;

//   function debounced(...args) {
//     const context = this;
//     const shouldCallNow = leading && timerId === null;

//     clearTimeout(timerId);

//     timerId = setTimeout(() => {
//       timerId = null;
//       if (!leading) {
//         fn.apply(context, args);
//       }
//     }, delay);

//     if (shouldCallNow) {
//       fn.apply(context, args);
//     }
//   }

//   debounced.cancel = () => {
//     clearTimeout(timerId);
//     timerId = null;
//   };

//   return debounced;
// }

// /**
//  * Custom Throttle Algorithm (timestamp-based + trailing guarantee)
//  * @param {Function} fn - Function to throttle
//  * @param {number} limit - Minimum interval between calls in ms
//  */
// function throttle(fn, limit = 300) {
//   let lastRan = 0;
//   let trailingTimer = null;

//   return function throttled(...args) {
//     const context = this;
//     const now = Date.now();
//     const remaining = limit - (now - lastRan);

//     if (remaining <= 0) {
//       clearTimeout(trailingTimer);
//       trailingTimer = null;
//       lastRan = now;
//       fn.apply(context, args);
//     } else if (!trailingTimer) {
//       trailingTimer = setTimeout(() => {
//         lastRan = Date.now();
//         trailingTimer = null;
//         fn.apply(context, args);
//       }, remaining);
//     }
//   };
// }

// // Practical Window Resize Example using custom debounce
// function setupResponsiveEmployeeGrid() {
//   if (typeof window === "undefined") return;

//   const handleResize = debounce(() => {
//     const width = window.innerWidth;
//     const columns = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
//     console.log(`[Debounced Resize] Viewport: ${width}px -> ${columns} columns`);
//   }, 250);

//   window.addEventListener("resize", handleResize);
// }


// // ============================================================================
// // 5. REAL-TIME INSTANT SEARCH BOX FILTER (Debounced API Requests)
// // ============================================================================
// /*
// Combines:
// - Custom `debounce()` to avoid firing an API call on every keystroke.
// - `AbortController` to cancel in-flight requests if the user types again
//   (prevents race conditions where an older slower response overwrites a newer one).
// - Curried `buildEmployeesUrl()` to construct the query URL cleanly.
// */

// function createEmployeeInstantSearch({
//   inputSelector = "#employee-search",
//   listSelector = "#employee-list",
//   statusSelector = "#search-status",
//   delay = 300,
// } = {}) {
//   if (typeof document === "undefined") return null;

//   const input = document.querySelector(inputSelector);
//   const list = document.querySelector(listSelector);
//   const status = document.querySelector(statusSelector);

//   if (!input || !list) {
//     console.warn("Instant search elements not found in DOM.");
//     return null;
//   }

//   let activeController = null;

//   const renderEmployees = (employees, deptMap) => {
//     if (!employees.length) {
//       list.innerHTML = `<li class="empty">No matching employees found.</li>`;
//       return;
//     }

//     list.innerHTML = employees
//       .map((emp) => {
//         const dept = deptMap.get(emp.department_id);
//         const deptLabel = dept ? `${dept.department_name} (${dept.location})` : `Dept #${emp.department_id}`;
//         return `
//         <li class="employee-card" data-employee-id="${emp.employee_id}">
//           <strong>${emp.employee_name}</strong> — ${deptLabel} | ₹${emp.salary} | ${emp.email}
//           <button type="button" data-action="delete">Remove</button>
//         </li>`;
//       })
//       .join("");
//   };

//   const fetchFilteredEmployees = async (query) => {
//     // Cancel any previous in-flight request
//     if (activeController) {
//       activeController.abort();
//     }
//     activeController = new AbortController();

//     const trimmed = query.trim();
//     const url = buildEmployeesUrl({ search: trimmed });
//     if (status) status.textContent = "Searching...";

//     try {
//       const response = await fetch(url, { signal: activeController.signal });
//       if (!response.ok) {
//         throw new Error(`HTTP ${response.status}: ${response.statusText}`);
//       }

//       const payload = await response.json();
//       const allEmployees = payload?.data?.employees ?? [];
//       const deptMap = createDepartmentLookup(payload?.data?.departments ?? []);

//       // Client-side fallback filter in case backend ignores ?search= query param
//       const q = trimmed.toLowerCase();
//       const matched = q
//         ? allEmployees.filter((emp) => {
//             const deptName = deptMap.get(emp.department_id)?.department_name ?? "";
//             return (
//               emp.employee_name.toLowerCase().includes(q) ||
//               emp.email.toLowerCase().includes(q) ||
//               deptName.toLowerCase().includes(q)
//             );
//           })
//         : allEmployees;

//       renderEmployees(matched, deptMap);
//       if (status) status.textContent = `Showing ${matched.length} of ${allEmployees.length} employee(s)`;
//     } catch (error) {
//       if (error.name === "AbortError") {
//         // Expected when a newer keystroke supersedes an older request
//         return;
//       }
//       console.error("Employee search failed:", error);
//       if (status) status.textContent = "Error loading employees.";
//     }
//   };

//   const debouncedSearch = debounce((event) => {
//     fetchFilteredEmployees(event.target.value);
//   }, delay);

//   input.addEventListener("input", debouncedSearch);

//   // Initial load + return cleanup handle
//   fetchFilteredEmployees("");
//   return () => {
//     input.removeEventListener("input", debouncedSearch);
//     debouncedSearch.cancel();
//     if (activeController) activeController.abort();
//   };
// }


// // ============================================================================
// // 6. PERFORMANCE AUDITS USING LIGHTHOUSE
// // ============================================================================
// /*
// THEORY & METRICS:
// Lighthouse audits web pages across Performance, Accessibility, Best Practices, and SEO.
// Key Performance Metrics (Core Web Vitals & Lab Metrics):
// 1. FCP (First Contentful Paint): Time until first text/image is painted (< 1.8s good).
// 2. LCP (Largest Contentful Paint): Time until main content is visible (< 2.5s good).
// 3. TBT (Total Blocking Time): Sum of time main thread is blocked by tasks > 50ms
//    between FCP and TTI (< 200ms good). Directly tied to Event Loop blocking!
// 4. CLS (Cumulative Layout Shift): Visual stability / unexpected layout jumps (< 0.1 good).
// 5. SI  (Speed Index): How quickly page contents are visually populated (< 3.4s good).

// HOW THE CONCEPTS ABOVE IMPROVE LIGHTHOUSE SCORES:
// - Event Loop awareness: Splitting heavy synchronous work prevents >50ms Long Tasks,
//   lowering Total Blocking Time (TBT) and improving Interaction to Next Paint (INP).
// - Event Delegation: Fewer DOM listeners reduce scripting/memory overhead during load.
// - Debouncing + AbortController: Prevents network flooding and redundant DOM repaints
//   during rapid typing or window resizing, reducing main-thread work & layout thrashing.

// HOW TO RUN LIGHTHOUSE:
// 1. Chrome DevTools:
//    Open DevTools (F12) -> "Lighthouse" tab -> Select categories -> "Analyze page load".
// 2. Lighthouse CLI (Terminal):
//    npx lighthouse http://localhost:5000 --view
//    npx lighthouse http://localhost:5000 --only-categories=performance --output=json --output-path=./lighthouse-report.json
// 3. Programmatic / Automated Audit Check (Node.js):
//    Parse the JSON report or run Lighthouse in CI to enforce performance budgets:
// */

// function summarizeLighthouseReport(reportJson) {
//   const { categories, audits } = reportJson;
//   return {
//     performanceScore: Math.round((categories?.performance?.score ?? 0) * 100),
//     fcp: audits?.["first-contentful-paint"]?.displayValue,
//     lcp: audits?.["largest-contentful-paint"]?.displayValue,
//     tbt: audits?.["total-blocking-time"]?.displayValue,
//     cls: audits?.["cumulative-layout-shift"]?.displayValue,
//     speedIndex: audits?.["speed-index"]?.displayValue,
//   };
// }

// // Node-safe quick verification when running `node PRACTICE.JS`
// if (typeof window === "undefined") {
//   console.log("Built Employees API URL:", buildEmployeesUrl({ search: "dev", department: "engineering" }));
// }


// function twoSum(arr, target) {
//     let map = new Map();

//     for (let i = 0; i < arr.length; i++) {

//         let complement = target - arr[i];

//         if (map.has(complement)) {
//             return [map.get(complement), i];
//         }

//         map.set(arr[i], i);
//     }

//     return [];
// }

// let arr = [2, 7, 8, 12];
// let target = 9;

// console.log(twoSum(arr, target)); 
 
// function twoSum(arr, target){
//     let map = new Map();
//     for(i=0;i<arr.length;i++){
//         let complement = target-arr[i];
//         if(map.has(complement)){
//             return [map.get(complement),i];
//         }
//         map.set(arr[i],i);
//     } 
//     return [];
// }
// let arr = [2,7,8,12];
// let target = 9;

function twoSum(arr,target){
    let map = new Map();
    for(i=0;i<arr.length;i++){
        let complement = target -arr[i];
        if(map.has(complement)){
            return [map.get(complement), i];
        }
        map.set(arr[i],i);
    } 
    return [];
}

let arr = [3, 2, 4, 6, 5];
let target = 10;