<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Union Assurance — Raffle Draw 2024</title>
    <link rel="stylesheet" href="{{ asset('css/animations.css') }}">
    <link rel="stylesheet" href="{{ asset('css/fireworks.css') }}">
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
    <div id="app">
        <!-- Pages rendered by JS router -->
    </div>

    <div id="toast-container"></div>

    <script src="{{ asset('js/sounds.js') }}"></script>
    <script src="{{ asset('js/confetti.js') }}"></script>
    <script src="{{ asset('js/fireworks.js') }}"></script>
    <script src="{{ asset('js/checkin.js') }}"></script>
    <script src="{{ asset('js/raffle.js') }}"></script>
    <script src="{{ asset('js/draw.js') }}"></script>
    <script src="{{ asset('js/app.js') }}"></script>
</body>
</html>
