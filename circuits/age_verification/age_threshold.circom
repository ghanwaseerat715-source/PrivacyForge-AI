pragma circom 2.1.6;

include "circomlib/circuits/bitify.circom";

template AgeThreshold() {
    signal input age;
    signal input minimumAge;
    signal input delta;

    component ageBits = Num2Bits(8);
    component minBits = Num2Bits(8);
    component deltaBits = Num2Bits(8);

    ageBits.in <== age;
    minBits.in <== minimumAge;
    deltaBits.in <== delta;

    age === minimumAge + delta;
}

component main {public [minimumAge]} = AgeThreshold();
