#include <SoftwareSerial.h>
SoftwareSerial HM10(10, 11); // RX, TX

void setup() {
  Serial.begin(57600);
  while (!Serial) {
    ;
  }
  Serial.println("Serial communication is set : IDE <-> Arduino UNO & HM-10");

  HM10.begin(38400);
  HM10.println("Bluetooth communication is set : Terminal <-> Arduino UNO & HM-10");
}

void loop() {
  if (HM10.available()) {
    char buffer = HM10.read();
    Serial.write(buffer);
  }
  if (Serial.available()) {
    HM10.write(Serial.read());
  }  
}