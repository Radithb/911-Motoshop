<?php

namespace App\Enums;

enum TransactionType: string
{
    case SERVICE = 'service';
    case PART_ONLY = 'part_only';
}
