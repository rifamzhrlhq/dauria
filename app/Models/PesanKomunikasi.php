<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class PesanKomunikasi extends Model {
    protected $table = 'pesan_komunikasi';
    protected $fillable = ['sender_id', 'receiver_id', 'permintaan_id', 'pesan'];
}
