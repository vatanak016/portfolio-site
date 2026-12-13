## Overview

Our team built a six-degree-of-freedom arm that sorts colored objects. I built the **vision subsystem**: the part that looks at the workspace, finds each object and turns its position into a target the arm can reach.

## How it works

- A Raspberry Pi 4 with Camera Module 3 captures frames through **Picamera2**.
- **OpenCV** HSV thresholds isolate red, green and blue objects, and NumPy handles the masks.
- Each object's center is mapped to a grid cell, then to board coordinates the arm understands.
- The arm reaches those positions by **pose teaching**: we moved it by hand and recorded servo angles for each cell from the terminal and Python code.
- Six MG996R servos are driven by a PCA9685 over I2C, powered from a separate 5 V, 15 A supply.

I also designed the camera bracket in Tinkercad and 3D-printed it.

## Results

In informal tests the arm picked objects at grid-cell centers about **9 times out of 10**. Accuracy on grid lines and across the full workspace hasn't been measured yet.

## What I'd do next

Measure accuracy across the whole board, and replace taught poses with computed inverse kinematics.
