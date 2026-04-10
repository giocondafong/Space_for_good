int led = 6;
int pot = 0;
int brillo;

void setup() {
  Serial.begin(9600);
  pinMode(led,OUTPUT);
}

void loop() {
  brillo = analogRead(pot)/4;
  Serial.print("brillo: ");
  Serial.println(brillo);
  analogWrite(led,brillo);
}
