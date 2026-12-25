namespace MyApp.ApiService.Services.Cv;

public class CvRejectedException(string message) : Exception(message);

public class CvGenerationException(string message, Exception? inner = null) : Exception(message, inner);
