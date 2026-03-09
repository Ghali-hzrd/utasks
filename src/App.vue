<template>
  <router-view />
</template>

<script setup>
</script>

<style>
* {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  min-height: 100%;
  font-family: Arial, Helvetica, sans-serif;
}

body {
  background:
    radial-gradient(circle at top left, rgba(88, 166, 255, 0.25), transparent 30%),
    radial-gradient(circle at top right, rgba(255, 99, 132, 0.18), transparent 28%),
    radial-gradient(circle at bottom left, rgba(72, 187, 120, 0.18), transparent 30%),
    linear-gradient(135deg, #0f172a, #1e293b 45%, #111827);
  color: #e5e7eb;
}
</style>
