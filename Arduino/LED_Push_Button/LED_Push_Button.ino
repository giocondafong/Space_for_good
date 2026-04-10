// Encendico de un led 

const int Boton1 = 12; 
const int led1 = 9; 
int EstadoB1 = 0; 

void setup() {
  pinMode(led1, OUTPUT); 
  pinMode(Boton1, INPUT); 
}

void loop() {
  EstadoB1 = digitalRead(Boton1);

 if(EstadoB1 == HIGH) {
   digitalWrite(led1, HIGH); 
 }
 else{
   digitalWrite(led1, LOW);
 }
}
