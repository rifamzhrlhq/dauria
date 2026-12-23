<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DataTekstil extends Model
{
    protected $table = 'data_tekstil';

    protected $fillable = [
        'kode_batch',
        'kategori_material',
        'tipe_tekstil',
        'peruntukan',
        'grade_kualitas',
        'berat_bersih',
        'jumlah_item',
        'lokasi_rak_gudang',
        'status_stok',
        'keterangan',
    ];
}
