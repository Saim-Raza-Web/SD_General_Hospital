<?php
// Shared Navigation Component
// Include this in all pages instead of duplicating navigation code
?>
<nav>
  <ul>
    <li><a href="index.html">HOME</a></li>
    <li><a href="patients.html">PATIENTS</a></li>
    <li><a href="doctors.html">DOCTORS</a></li>
    <li><a href="appointments.html">APPOINTMENTS</a></li>
    <li><a href="departments.html">DEPARTMENTS</a></li>
    <li><a href="billing.html">BILLING</a></li>
    <li><a href="inventory.html">INVENTORY</a></li>
    <li><a href="ContactUs.html">CONTACTUS</a></li>
  </ul>
</nav>
<div id="user-actions">
  <li id="loginLogoutNavItem"></li>
</div>

<script>
  // Shared navigation and logout functionality
  document.addEventListener('DOMContentLoaded', function() {
    const loginLogoutNavItem = document.getElementById('loginLogoutNavItem');
    
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
      loginLogoutNavItem.innerHTML = '<a href="#" id="navLogoutLink">Logout (' + sessionStorage.getItem('loggedInEmail') + ')</a>';
      const navLogoutLink = document.getElementById('navLogoutLink');
      if (navLogoutLink) {
        navLogoutLink.addEventListener('click', function(event) {
          event.preventDefault();
          sessionStorage.removeItem('isLoggedIn');
          sessionStorage.removeItem('loggedInEmail');
          sessionStorage.removeItem('loggedInRole');
          window.location.href = 'index.html';
        });
      }
    } else {
      loginLogoutNavItem.innerHTML = '<a href="login.html">Login</a>';
    }
  });
</script>
