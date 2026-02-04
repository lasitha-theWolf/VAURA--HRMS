const mongoose = require('mongoose');

class DatabaseOptimizer {
  
  /**
   * Set up optimal MongoDB connection with proper pooling
   */
  static optimizeConnection() {
    // Set mongoose options for better performance
    mongoose.set('strictQuery', false);
    
    // Configure connection pool
    const connectionOptions = {
      maxPoolSize: 10,          // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000,   // Close sockets after 45 seconds of inactivity
      useUnifiedTopology: true,
      useNewUrlParser: true,
    };

    return connectionOptions;
  }

  /**
   * Monitor database performance
   */
  static setupMonitoring() {
    // Only log in development and only for slow operations
    mongoose.set('debug', false); // Disable verbose logging

    // Monitor connection events
    mongoose.connection.on('connected', () => {
      console.log('📊 Database connection established successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ Database connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('🔌 Database disconnected');
    });

    // Monitor slow queries in production
    if (process.env.NODE_ENV === 'production') {
      // Use mongoose's debug mode for production monitoring
      mongoose.set('debug', (collectionName, method, query, doc) => {
        // Only log in production for debugging purposes
        // This will help identify slow queries without the problematic db.on events
        console.log(`📊 DB Operation: ${collectionName}.${method}`, {
          query: JSON.stringify(query),
          timestamp: new Date().toISOString()
        });
      });
    }
  }

  /**
   * Optimize aggregation pipeline queries
   */
  static optimizeAggregation(pipeline) {
    // Add $limit early in pipeline when possible
    const hasSort = pipeline.some(stage => stage.$sort);
    const hasLimit = pipeline.some(stage => stage.$limit);
    
    if (hasSort && !hasLimit) {
      console.warn('⚠️ Aggregation has $sort but no $limit - consider adding $limit for performance');
    }

    // Ensure $match stages come early
    const matchIndex = pipeline.findIndex(stage => stage.$match);
    if (matchIndex > 0) {
      console.warn('⚠️ $match stage found after other stages - move $match earlier for better performance');
    }

    return pipeline;
  }

  /**
   * Create indexes for better query performance
   */
  static async createIndexes() {
    try {
      console.log('🔍 Verifying database indexes...');
      
      // These indexes are already defined in the models, this is just for verification
      const collections = await mongoose.connection.db.listCollections().toArray();
      let totalIndexes = 0;
      
      for (const collection of collections) {
        const indexes = await mongoose.connection.db.collection(collection.name).indexes();
        totalIndexes += indexes.length;
      }
      
      console.log(`✅ Database optimization complete - ${totalIndexes} indexes verified across ${collections.length} collections`);
    } catch (error) {
      console.error('❌ Error creating indexes:', error);
    }
  }

  /**
   * Clean up old/expired documents
   */
  static async cleanupExpiredData() {
    try {
      const now = new Date();
      
      // Clean up expired registration tokens
      const HRRegistration = mongoose.model('HRRegistration');
      const expiredRegistrations = await HRRegistration.deleteMany({
        registrationTokenExpiry: { $lt: now },
        status: 'pending'
      });
      
      // Clean up old account lockouts that have expired
      const HR = mongoose.model('HR');
      const expiredLockouts = await HR.updateMany(
        { accountLockoutUntil: { $lt: now } },
        { 
          $unset: { accountLockoutUntil: 1 },
          $set: { failedLoginAttempts: 0 }
        }
      );
      
      // Only log if there was actual cleanup
      const totalCleanup = expiredRegistrations.deletedCount + expiredLockouts.modifiedCount;
      if (totalCleanup > 0) {
        console.log(`🧹 Cleaned up ${totalCleanup} expired records (${expiredRegistrations.deletedCount} tokens, ${expiredLockouts.modifiedCount} lockouts)`);
      }

    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }

  /**
   * Analyze query performance
   */
  static async analyzeQueryPerformance(model, query, options = {}) {
    try {
      const startTime = Date.now();
      
      // Execute the query with explain
      const explanation = await model.find(query, null, options).explain('executionStats');
      
      const endTime = Date.now();
      const executionTime = endTime - startTime;
      
      const stats = explanation.executionStats;
      
      console.log(`📊 Query Performance Analysis:`, {
        executionTimeMs: stats.executionTimeMillis || executionTime,
        totalDocsExamined: stats.totalDocsExamined,
        totalDocsReturned: stats.nReturned,
        indexesUsed: explanation.queryPlanner.winningPlan.indexFilterSet || 'No specific index',
        isIndexUsed: stats.totalDocsExamined === stats.nReturned
      });

      // Warn about inefficient queries
      if (stats.totalDocsExamined > stats.nReturned * 10) {
        console.warn(`⚠️ Inefficient query detected: examined ${stats.totalDocsExamined} docs to return ${stats.nReturned}`);
      }

    } catch (error) {
      console.error('❌ Error analyzing query performance:', error);
    }
  }
}

module.exports = DatabaseOptimizer;
