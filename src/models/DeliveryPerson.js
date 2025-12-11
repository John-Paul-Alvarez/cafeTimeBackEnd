class DeliveryPerson {
  /**
   * @param {string} orderId
   * @param {{lat:number,lng:number}} start
   * @param {{lat:number,lng:number}} destination
   * @param {{lat:number,lng:number}[]} routeCoords
   */
  constructor(orderId, start, destination, routeCoords) {
    this.orderId = orderId;
    this.start = start;            
    this.destination = destination; 
    this.currentLocation = start;
    this.destination = destination;

    this.routeCoords = Array.isArray(routeCoords) ? routeCoords : [start, destination];
    this.progress = 0; 

    this.status = "On the way"; // "Preparing" | "On the way" | "Delivered" |
    this.createdAt = Date.now();

    // how many route points to jump per tick (tune for speed)
    this.stepPerTick = 3;
  }

  /** Simulated movement along the precomputed route */
  moveNext() {
    if (this.status !== "On the way") return;

    // Move N steps per tick for faster progress
    this.progress = Math.min(this.progress + this.stepPerTick, this.routeCoords.length - 1);
    this.currentLocation = this.routeCoords[this.progress];

    if (this.progress >= this.routeCoords.length - 1) {
      this.status = "Delivered";
    }
  }

  /** Future: update from real GPS instead of simulated steps */
  updateFromGPS(gpsCoord) {
    if (!gpsCoord || typeof gpsCoord.lat !== "number" || typeof gpsCoord.lng !== "number") return;
    this.currentLocation = gpsCoord;
    // set status rules here if needed
  }

  
  getState(extras = {}) {
    return {
      orderId: this.orderId,
      position: this.currentLocation,
        start: this.start,              
      destination: this.destination,  
      status: this.status,
      createdAt: this.createdAt,
      ...extras,
    };
  }

  cancel() {
    if (this.status === "Delivered") return;
    this.status = "Cancelled";
  }
}

module.exports = DeliveryPerson;





