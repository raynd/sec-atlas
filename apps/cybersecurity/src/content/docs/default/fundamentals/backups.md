---
title: Testing a backup
description: Check whether a restored record is complete and timely.
---

## Example: the missing address change

A backup from yesterday opens successfully, but the pharmacy changed its address this morning.
Restoring the old record alone could send a delivery to the wrong building.

In a separate test environment, restore a fictional record and compare it with the
last approved change. Note how long recovery takes and which changes are missing.
This checks [integrity and availability](../cia-triad/), not the entire incident plan.

Source: [NIST SP 800-53 Rev. 5, CP-9 and CP-10](https://doi.org/10.6028/NIST.SP.800-53r5).
