<?php
date_default_timezone_set("UTC");
foreach (['PrayerTimes','Fajr','Isha'] as $name) require "src/MoonSighting/$name.php";
use IslamicNetwork\MoonSighting\Fajr;
use IslamicNetwork\MoonSighting\Isha;
foreach ([51.521648,0,-33.87,-55,55,60,69.65,25.2119894] as $lat) {
 for ($date = new DateTime('2026-01-01'); $date->format('Y')<2029; $date->modify('+1 day')){
 $f = new Fajr($date, $lat);
 $row=[$date->format('Y-m-d'),$lat,$f->getDyy(),$f->getMinutesBeforeSunrise()];
 foreach (['general','ahmer','abyad'] as $sha) $row[]=(new Isha($date,$lat,$sha))->getMinutesAfterSunset();
 echo implode(',',$row)."\n";
 }
}
