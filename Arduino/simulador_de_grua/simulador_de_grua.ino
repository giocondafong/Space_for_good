#include <Arduino.h>
#include <Wire.h>
#include <SoftwareSerial.h>


double angle_rad = PI/180.0;
double angle_deg = 180.0/PI;
double velocidad; 
double leds; 
double distancia; 
float getDistance(int trig, int echo){
   pinMode(trig,OUTPUT);
   digitalWrite(trig,LOW); 
   delayMicroseconds(2); 
   digitalWrite(trig, HIGH);
   delayMicroseconds(10);
   digitalWrite(trig,LOW); 
   pinMode(echo, INPUT); 
  return pulseIn(echo,HIGH, 30000)/58.0;
}
void _delay(float seconds){
   long endTime = millis() + seconds * 1000;
   while(millis() < endTime) _loop();   
 }

 void loop(){
 }

void setup(){

  Serial.begin(9600);
    velocidad = 0; 
    leds = 255; 

    pinMode(4,OUTPUT); 
    pinMode(11,OUTPUT); 
    pinMode(6,OUTPUT); 
    pinMode(10,OUTPUT);
    pinMode(9,OUTPUT);
    pinMode(8,OUTPUT);
    pinMode(7,OUTPUT); 
    pinMode(5,OUTPUT); 
}

void loop(){

  distancia = getDistance(3,2);
  _delay(0.1);
Serial.println(distancia);

if((distancia) > (10) && (distancia) < (20)){
  leds = 255;
  velocidad = 120;
  analogWrite(11,velocidad);
  analogWrite(6,0);
  analogWrite(10,velocidad);
  analogWrite(9,0);
  analogWrite(8,leds);
  analogWrite(7,leds);
  analogWrite(5,0);
}
if(((distancia) > (2) && (distancia) < (10))){
  leds = 255;
  velocidad = 120;
  analogWrite(11,0);
  analogWrite(6,velocidad);
  analogWrite(10,0);
  analogWrite(9,velocidad);
  analogWrite(8,0);
  analogWrite(7,leds);
  analogWrite(5,leds);
  tone(4,587,250);
}
if(((distancia) > (20) || (distancia) < (2))){
  leds = 255;
  velocidad= 120;
  analogWrite(11,0);
  analogWrite(6,0);
  analogWrite(10,0);
  analogWrite(9,0);
  analogWrite(8,leds);
  analogWrite(7,leds);
  analogWrite(5,leds);

}

 
}


