<?php

namespace App\Enums;

enum CoachProfileStatus: string
{
    case Draft = 'draft';
    case Published = 'published';
    case Hidden = 'hidden';
}