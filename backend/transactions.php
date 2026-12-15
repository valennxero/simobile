<?php
// GET transactions.php -> riwayat transaksi (terbaru dulu), JSON bersarang
require 'lib_transactions.php';

respond(load_transactions($conn));
