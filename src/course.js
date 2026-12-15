const topic=(id,name,group,summary,why,how,application,suitable,formula,notation,example,limits)=>({id,name,group,summary,why,how,application,suitable,formula,notation,example,limits});
export const topics=[
topic('intro','Introduction to Machine Learning','Foundations','Machine learning estimates a rule from examples.','A hand-written rule cannot capture every combination of household conditions.','Define an outcome, gather examples, fit on training data, test on separate observations.','Supervised learning predicts occupancy, unsupervised learning groups usage patterns, and reinforcement learning studies actions and rewards.','Use when representative observations and a measurable objective exist.',String.raw`\hat f=\arg\min_{f\in\mathcal F}\sum_i L(y_i,f(x_i))`,'x is a feature vector, y is the target, and L is a loss.','For observed labels [0,1,1], a constant classifier predicting 1 makes one error. Predicting 0 makes two errors. The empirical 0–1 risks are 1/3 and 2/3.','Performance can fall when a new home differs from the training homes.'),
topic('math','Mathematical Foundations','Foundations','Linear algebra, probability and calculus describe model structure, uncertainty and training.','They make each computation inspectable.','Represent data as vectors, quantify uncertainty and take derivatives of losses.','Measure sensor similarity, update model parameters and extract correlated patterns.','Use precise units and definitions before fitting.',String.raw`\nabla L=(\partial_1 L,\ldots,\partial_d L)^T`,'L is a scalar loss. Each component measures sensitivity to one parameter.','For L(w₁,w₂)=(w₁−2)²+3w₂², at (0,1) the gradient is (−4,6). A 0.1 descent step gives (0.4,0.4).','Derivatives are local. A large descent step can increase loss.'),
topic('representation','Data Representation','Foundations','Rows are observations, columns are attributes, and the label or target is kept separate.','A consistent representation preserves meaning and units.','Encode categories, represent timestamped sensors in a table and retain metadata.','Use one row per ten-minute measurement in EnergyBrain.','Use tables for sensors and tensors for images.',String.raw`X\in\mathbb R^{n\times d},\quad y\in\mathbb R^n`,'n is sample count, d is the number of input features.','Two rooms at 23 °C and 100 lx, and 27 °C and 240 lx yield rows [23,100] and [27,240]. Occupancy labels [0,1] form y separately.','Converting categories to arbitrary integers can introduce a spurious order.'),
topic('sklearn','Scikit-learn','Foundations','Scikit-learn supplies estimators, transformations, validation and reusable pipelines.','Its fit and predict conventions keep experiments reproducible.','Build a pipeline so each transformer fits only on the training partition.','Train presence classification on historical sensor rows.','Use when features fit conventional tabular estimators.',String.raw`z=(x-\mu_{\rm train})/\sigma_{\rm train}`,'Mean and standard deviation come from training.','Training rows 20 and 24 have mean 22 and population SD 2. A test value 26 transforms to 2 using the same mean and SD.','A pipeline prevents preprocessing leakage only if the pipeline itself is fitted on the training split.'),
topic('acquisition','Data Acquisition and Web Scraping','Foundations','Acquire observations from sensors, public repositories, APIs or permitted HTML.','Provenance and permission affect reproducibility and responsible reuse.','Check the license and access rules, document fields and timestamps, and validate the downloaded file.','Use UCI archives or parse a local example device table.','Use open datasets or authorized access and minimize personal information.',String.raw`\text{completeness}=n_{\rm observed}/n_{\rm expected}`,'Count valid measurements against the expected sampling grid.','A 10-minute grid expects six rows per hour. With five received rows, completeness is 5/6 ≈ 83.3%.','Availability can depend on the event being measured. Missingness can bias results.'),
topic('preprocess','Data Wrangling and Preprocessing','Foundations','Clean inconsistent values and transform inputs while preserving their provenance.','Missing or incomparable values can distort fitting and evaluation.','Inspect types, deduplicate, set missingness policy, encode categories and scale as appropriate.','Clean noisy temperature readings before occupancy classification.','Use train-fitted transforms for predictive models.',String.raw`x_{\rm minmax}=(x-x_{\min})/(x_{\max}-x_{\min})`,'The range uses extrema from the fitted reference rows.','For [10,20,30], the middle observation becomes (20−10)/(30−10)=0.5. A constant column needs an explicit zero-range convention.','Test data may legitimately scale outside [0,1].'),
topic('features','Feature Engineering','Foundations','Construct inputs that encode domain structure or useful patterns.','A model can learn simpler relationships from an informative representation.','Create lags with past-only observations and encode periodic time with sine/cosine pairs.','Use appliance Wh from 10 and 60 minutes before prediction.','Use when the derived features are known at prediction time.',String.raw`h\mapsto (\sin(2\pi h/24),\cos(2\pi h/24))`,'h is hours since midnight.','At 06:00, the angle is π/2, so the pair is (1,0). At 18:00 it is 3π/2, giving (−1,0).','Using genuinely observed past targets evaluates rolling one-step prediction. Longer multi-step forecasts require another protocol.'),
topic('validation','Model Training and Validation','Foundations','Train, validate and test on separate partitions matched to the intended deployment.','Training error alone favors overfitting.','Choose model and hyperparameters on validation, then evaluate held-out observations. Preserve temporal order for forecasting.','EnergyBrain uses successive chronological train, validation and test blocks.','Use stratified folds for independent classification and ordered splits for time series.',String.raw`\operatorname{MAE}=\frac{1}{n}\sum_i|y_i-\hat y_i|`,'y is observed and ŷ is predicted on held-out rows.','Actual [20,40,60] and predictions [22,37,65] give errors 2,3,5 and MAE 10/3 Wh.','Repeatedly selecting on the test set turns it into another validation set.'),
topic('knn','k-Nearest Neighbors','Supervised','kNN classifies a query by the labels of its closest training examples.','It captures local nonlinear structure without fitting a global boundary.','Compute distances, sort neighbors, and vote. Scale inputs when units differ.','Classify room occupancy from comparable sensor features.','Suitable for modest, low-dimensional datasets with a meaningful distance.',String.raw`d_2(x,z)=\sqrt{\sum_j(x_j-z_j)^2},\quad d_1(x,z)=\sum_j|x_j-z_j|`,'x is the query, z is a training point, and k is the number of voting neighbors.','For query (0,0), points (1,0)[1], (0,2)[0], (2,2)[1] have Euclidean distances 1, 2, √8. With k=3, votes are 2 to 1 for class 1.','Sensitive to irrelevant features, scale and density. Prediction requires looking up neighbors.'),
topic('bayes','Naive Bayes','Supervised','Naive Bayes combines a class prior with feature likelihoods assuming conditional independence.','Few parameters give a fast interpretable baseline.','Fit class-specific Gaussian means and variances for continuous inputs, sum log likelihoods and normalize.','Estimate occupancy from standardized sensor signals.','Use as a baseline when conditional independence is plausible or tolerable.',String.raw`P(c\mid x)=\frac{P(c)\prod_jp(x_j\mid c)}{\sum_{c\prime} P(c\prime)\prod_jp(x_j\mid c\prime)}`,'c denotes class and p is a class-conditional density for continuous features.','For two prior weights 0.4 and 0.6 and likelihood products 0.5 and 0.2, numerators are 0.20 and 0.12. The first posterior is 0.20/0.32=0.625.','Correlated sensors can double-count evidence and distort probabilities.'),
topic('linear','Linear Regression','Supervised','Linear regression models a continuous outcome as an affine combination of inputs.','Coefficients offer a clear baseline and residuals expose model misspecification.','Minimize squared residuals with a stable solver or gradient descent.','Predict appliance energy in Wh.','Use when the relationship is approximately linear or engineered features make it so.',String.raw`\hat y=w_0+w^Tx,\quad J(w)=\frac1n\sum_i(\hat y_i-y_i)^2`,'w contains slopes, w₀ is an intercept, and J is mean squared error.','With ŷ=2+3x and inputs 1,2, predictions are 5 and 8. Observations 4 and 10 give residuals −1 and 2 and MSE 2.5.','Outliers influence squared loss. Extrapolation can yield unrealistic values.'),
topic('logistic','Logistic Regression','Supervised','Logistic regression transforms affine log odds into a binary probability.','It separates score estimation from the final action threshold.','Minimize binary cross-entropy and classify with an adjustable threshold.','Turn on lighting only when occupancy is sufficiently likely.','Useful as interpretable binary classification with approximately linear log odds.',String.raw`p=\sigma(w_0+w^Tx),\quad \sigma(z)=\frac{1}{1+e^{-z}}`,'z is the logit and p is the fitted probability for class 1.','A logit ln 3 has p=3/(1+3)=0.75. At threshold 0.5 predict 1. At threshold 0.8 predict 0.','Nonlinear boundaries need transformed features, and probabilities may need calibration.'),
topic('svm','Support Vector Machines','Supervised','An SVM balances a wide margin with hinge-loss penalties. A kernel compares data in an implicit feature space.','Margins can generalize well in high-dimensional classification.','Optimize the soft-margin objective. The browser lab uses a fixed zero intercept and dual coordinate ascent.','Classify patterns from environmental sensors.','Use for relatively small labeled datasets and tuned scale and regularization.',String.raw`\min_w\frac12\|w\|^2+C\sum_i\max(0,1-y_if(x_i)),\quad K_\gamma=e^{-\gamma\|x-z\|^2}`,'Labels y are −1 or +1. C penalizes margin violations and γ sets the RBF width.','At x=(1,1), with w=(2,−1) and b=0, f(x)=1. A positive label has hinge loss max(0,1−1)=0. A negative label at the same point has loss 2.','Kernel scores are not calibrated probabilities. Scaling can substantially change the margin.'),
topic('tree','Decision Trees','Supervised','A decision tree uses recursive threshold tests to partition the input space.','The sequence of questions is inspectable and captures interactions.','Evaluate candidate splits and select the one with greatest weighted impurity reduction.','Explain an occupancy prediction by its actual light and sensor conditions.','Use small or regularized trees when transparent nonlinear rules matter.',String.raw`\Delta I=I(P)-\frac{n_L}{n}I(L)-\frac{n_R}{n}I(R),\quad I_G=1-\sum_cp_c^2`,'P is parent, L/R are split children, and p is class frequency.','A balanced parent of four points has Gini 0.5. A split into two pure children gives 0 weighted impurity and gain 0.5.','Greedy training can be unstable. Depth and leaf size control variance.'),
topic('forest','Random Forests','Supervised','A random forest aggregates trees trained with sampled rows and sampled feature subsets.','Averaging partially decorrelated models reduces variance.','Bootstrap rows, sample candidate features at nodes, then average regression outputs or class probabilities.','Ensemble EnergyBrain estimates when sensor relationships are nonlinear.','Use nonlinear tabular baselines with enough observations.',String.raw`\hat y=\frac{1}{B}\sum_{b=1}^B T_b(x)`,'B is tree count and Tᵦ(x) is a tree prediction.','Three regression trees predict 45, 60, and 75 Wh. Their mean is 180÷3=60 Wh.','Averaging cannot remove bias shared across trees. Correlated inputs complicate impurity importance.'),
topic('pca','Principal Component Analysis','Unsupervised','PCA projects centered data onto orthogonal directions of maximal variance.','It compresses correlated measurements and visualizes principal structure.','Center or standardize, form covariance, diagonalize and retain leading axes.','Compress correlated temperature and humidity channels.','Use when linear structure and variance are informative.',String.raw`S=\frac{X_c^TX_c}{n-1},\quad Sv_i=\lambda_i v_i,\quad Z=X_cV_k`,'Xc is centered data, vᵢ principal directions, λᵢ component variances.','For S=[[2,1],[1,2]], directions (1,1)/√2 and (1,−1)/√2 have eigenvalues 3 and 1. Keeping the first preserves 3/4=75% variance.','High variance may describe noise, and unscaled variables with large units can dominate.'),
topic('manifold','Manifold Learning','Unsupervised','MDS, Isomap and LLE construct lower-dimensional coordinates from distance or neighborhood structure.','Curved data can be poorly described by linear projections.','Classical MDS double-centers squared distances. Isomap substitutes graph path lengths. LLE preserves local reconstruction weights.','Inspect curved operating regimes of household sensors.','Use as exploratory tools for data with stable neighborhood structure.',String.raw`B=-\tfrac12 JD^{\circ 2}J,\qquad J=I-\tfrac1n\mathbf1\mathbf1^T`,'D is a distance matrix. B is the centered Gram estimate for classical MDS.','Two points at distance 4 give D²=[[0,16],[16,0]]. Centering yields B=[[4,−4],[−4,4]], eigenvalues 8 and 0, and 1D coordinates ±2.','Disconnected or shortcut-rich graphs distort Isomap. LLE can be unstable with sparse or noisy neighborhoods.'),
topic('kmeans','k-Means Clustering','Unsupervised','k-Means partitions observations into k groups using nearest centroids.','It summarizes common operating profiles with simple group prototypes.','Initialize centroids, assign by squared Euclidean distance, recompute means, and repeat until stable.','Group households by cooling and occupancy patterns.','Use for fairly compact clusters with comparable scaled features.',String.raw`J=\sum_{i=1}^{n}\big\|x_i-\mu_{c_i}\big\|^2`,'cᵢ is assignment, μc is the corresponding centroid.','For points 0,2,9 and initial centroids 0,9, groups are {0,2} and {9}. Update to 1 and 9, giving inertia (0−1)²+(2−1)²+0=2.','Local optima depend on seed. Inertia generally decreases as k grows and should be interpreted with silhouette.'),
topic('face','Face Detection Pipeline','Integrated application','Face detection estimates image bounding boxes for faces.','It finds candidate regions for privacy-preserving local workflows.','Resize the image, run a pretrained detector, filter confidence and suppress overlapping detections.','Demonstrate local face presence in an uploaded security-camera still.','Use for bounding boxes in consented images with known visual limitations.',String.raw`\operatorname{IoU}(A,B)=\frac{|A\cap B|}{|A\cup B|}`,'A and B are rectangles. IoU compares overlap relative to their union.','Two boxes of area 100 each with intersection 40 have union 160, so IoU=0.25. A threshold of 0.5 would retain both if their scores pass.','Occlusion, lighting and face scale affect results. Scores are detector confidences and require evaluation on labeled images.')
];
export const topicsById=Object.fromEntries(topics.map(t=>[t.id,t]));
export const pythonExamples={
intro:`import numpy as np
y = np.array([0, 1, 1])
for guess in (0, 1):
    print(guess, (y != guess).mean())`,
math:`import numpy as np
w = np.array([0.0, 1.0])
gradient = np.array([2*(w[0]-2), 6*w[1]])
print(w - .1*gradient)`,
representation:`import pandas as pd
df = pd.DataFrame({"temperature":[23,27], "light":[100,240],
                   "occupied":[0,1]})
X = df[["temperature","light"]].to_numpy()
y = df["occupied"].to_numpy()
print(X.shape, y.shape)`,
sklearn:`from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
X, y = [[21,20],[22,40],[24,300],[25,400]], [0,0,1,1]
model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(X, y)
print(model.predict_proba([[24,260]]))`,
acquisition:`from html.parser import HTMLParser
class Cells(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_cell = False
        self.cells = []
    def handle_starttag(self, tag, attrs):
        self.in_cell = tag == "td"
    def handle_endtag(self, tag):
        if tag == "td":
            self.in_cell = False
    def handle_data(self, data):
        if self.in_cell:
            self.cells.append(data)
parser = Cells()
parser.feed("<table><tr><td>Temperature</td><td>28</td></tr></table>")
print(parser.cells)`,
preprocess:`import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
train = [[20, 45], [22, np.nan], [24, 55]]
pipeline = make_pipeline(SimpleImputer(strategy="median"), StandardScaler())
pipeline.fit(train)
print(pipeline.transform([[25, np.nan]]))`,
features:`import numpy as np
import pandas as pd
df = pd.DataFrame({"hour":[0,6,12,18], "energy":[10,20,30,25]})
df["hour_sin"] = np.sin(2*np.pi*df.hour/24)
df["hour_cos"] = np.cos(2*np.pi*df.hour/24)
df["lag1"] = df.energy.shift(1)
print(df.dropna())`,
validation:`import numpy as np
from sklearn.model_selection import TimeSeriesSplit, cross_val_score
from sklearn.linear_model import LinearRegression
X = np.arange(60).reshape(-1, 1)
y = 10 + 2*X[:, 0] + np.sin(X[:, 0])
scores = cross_val_score(LinearRegression(), X, y,
    cv=TimeSeriesSplit(n_splits=4), scoring="neg_mean_absolute_error")
print(-scores)`,
knn:`from sklearn.neighbors import KNeighborsClassifier
X, y = [[1,0],[0,2],[2,2]], [1,0,1]
model = KNeighborsClassifier(n_neighbors=3, metric="euclidean").fit(X, y)
print(model.kneighbors([[0,0]]))
print(model.predict([[0,0]]))`,
bayes:`from sklearn.naive_bayes import GaussianNB
X, y = [[.1,1],[.2,1.2],[2.1,3],[2.4,3.6]], [0,0,1,1]
model = GaussianNB(priors=[.4,.6]).fit(X, y)
print(model.predict_proba([[.3,1.1]]))`,
linear:`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error
X = [[0,0],[1,0],[0,1],[1,1],[2,1]]
y = [2,5,6,9,12]
model = LinearRegression().fit(X[:4], y[:4])
print(model.intercept_, model.coef_)
print(mean_squared_error(y[4:], model.predict(X[4:])))`,
logistic:`from sklearn.linear_model import LogisticRegression
X, y = [[-2],[-1],[0],[1],[2],[3]], [0,0,0,1,1,1]
model = LogisticRegression().fit(X, y)
p = model.predict_proba([[1.25]])[0,1]
print(p, int(p >= .65))`,
svm:`from sklearn.svm import SVC
X = [[-2,-2],[-2,2],[2,-2],[2,2],[0,0],[.2,-.1]]
y = [1,1,1,1,0,0]
model = SVC(C=2, gamma=.7, kernel="rbf").fit(X,y)
print(model.support_, model.decision_function([[0,0]]))`,
tree:`from sklearn.tree import DecisionTreeClassifier, export_text
X, y = [[10],[45],[220],[410]], [0,0,1,1]
model = DecisionTreeClassifier(max_depth=2, criterion="entropy",
                               random_state=461).fit(X,y)
print(export_text(model, feature_names=["light_lux"]))
print(model.predict([[112]]))`,
forest:`from sklearn.ensemble import RandomForestRegressor
X, y = [[19],[22],[25],[26],[31],[35]], [20,23,38,41,72,90]
model = RandomForestRegressor(n_estimators=8, max_depth=3,
                              random_state=461).fit(X,y)
print([tree.predict([[26]])[0] for tree in model.estimators_])
print(model.predict([[26]]))`,
pca:`from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
X = [[1,1,0],[2,2,.1],[3,3,.4],[4,4,.3]]
model = PCA(n_components=2)
print(model.fit_transform(StandardScaler().fit_transform(X)))
print(model.explained_variance_ratio_)`,
manifold:`from sklearn.datasets import make_swiss_roll
from sklearn.manifold import MDS, Isomap, LocallyLinearEmbedding
X, _ = make_swiss_roll(n_samples=150, random_state=461)
models = [MDS(n_components=2, random_state=461, n_init=1),
          Isomap(n_neighbors=12),
          LocallyLinearEmbedding(n_neighbors=12, random_state=461)]
for model in models:
    print(type(model).__name__, model.fit_transform(X).shape)`,
kmeans:`from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
X = [[0,0],[0,1],[1,0],[6,6],[6,7],[7,6]]
model = KMeans(n_clusters=2, n_init=10, random_state=461).fit(X)
print(model.cluster_centers_, model.inertia_)
print(silhouette_score(X, model.labels_))`,
face:`# pip install opencv-python
# Put an image you have permission to use at portrait.jpg
from pathlib import Path
import cv2
image = cv2.imread("portrait.jpg")
if image is None:
    raise SystemExit("Missing portrait.jpg")
gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
cascade = cv2.CascadeClassifier(str(Path(cv2.data.haarcascades) /
                                    "haarcascade_frontalface_default.xml"))
boxes = cascade.detectMultiScale(gray, scaleFactor=1.1,
                                minNeighbors=5, minSize=(30,30))
print("Detected face boxes:", boxes)`
};
const qa=(id,text,options,answer,explain)=>({id,text,options,answer,explain});
export const assessment=[
qa('intro','Which task is supervised?',['Grouping homes without labels','Predicting metered Wh from labeled observations','Rotating a 3D model'],1,'Wh is an observed target used during training.'),
qa('intro','A constant classifier predicts occupied for labels [1,1,0,1]. What is its training error rate?',['0.25','0.5','0.75'],0,'One of four predictions is wrong.'),
qa('math','Compute (2,−1)·(3,4).',['10','−2','2'],2,'The dot product is 2×3−1×4=2.'),
qa('math','What is the gradient of x²+3y² at (2,1)?',['(2,3)','(4,6)','(4,0)'],1,'Partial derivatives are 2x and 6y.'),
qa('representation','A table has 30 samples with four input features. What is the shape of X?',['4 × 30','30 × 4','30 × 5'],1,'Rows are samples and targets are held separately.'),
qa('representation','How should nominal room types usually be encoded for a linear model?',['Sequential ranks','One-hot indicator columns','Multiply them'],1,'Indicators preserve category membership without imposing a rank.'),
qa('sklearn','What fits StandardScaler inside a properly split pipeline?',['Training rows','Test rows','All available rows'],0,'Only the training partition can supply feature means and scales.'),
qa('sklearn','What does predict_proba usually return for binary sklearn classifiers?',['Two class probability columns','Two feature columns','Residuals'],0,'Inspect classes_ to identify the class represented by each column.'),
qa('acquisition','Five of six expected measurements arrive. Completeness?',['60%','83.3%','120%'],1,'5/6 = 0.8333.'),
qa('acquisition','What makes a web-data acquisition reproducible?',['Keeping just a screenshot','Recording source, license, schema and retrieval procedure','Ignoring source changes'],1,'Provenance, access terms and transformation details are necessary.'),
qa('preprocess','Min-max scale 20 given a training range [10,30].',['0','0.5','2'],1,'(20−10)/(30−10)=0.5.'),
qa('preprocess','How can missingness cause a biased sample?',['It can depend on the underlying outcome','It always removes only duplicates','It never changes associations'],0,'If missingness is related to the measured outcome, complete cases are selective.'),
qa('features','What is the sine/cosine pair for 06:00?',['(0,1)','(1,0)','(−1,0)'],1,'At h=6 the angle is π/2.'),
qa('features','Which lag is available when predicting y at time t?',['y at t−1','y at t+1','The outcome at t'],0,'Only past observations are available for this setup.'),
qa('validation','For a time series, which block should supply the test data?',['The earliest block','A duplicate of training','A later held-out block'],2,'Later held-out rows emulate prediction on future observations.'),
qa('validation','Compute MAE for residuals −2, 4, −6.',['0','4','56'],1,'(2+4+6)/3=4.'),
qa('knn','What is Manhattan distance from (1,2) to (4,6)?',['5','7','25'],1,'|1−4|+|2−6|=7.'),
qa('knn','What can a very large k do?',['Smooth away local class boundaries','Always improve recall','Eliminate the need to scale'],0,'Larger neighborhoods average across local variation.'),
qa('bayes','Which assumption defines Naive Bayes?',['Features conditionally independent given class','Classes equally likely','Data must be uniformly distributed'],0,'Given the class, class-conditional likelihoods multiply.'),
qa('bayes','Unnormalized posterior weights are 0.2 and 0.3. First normalized probability?',['0.2','0.4','0.6'],1,'0.2/(0.2+0.3)=0.4.'),
qa('linear','Compute MSE for residuals −1 and 2.',['1.5','2.5','5'],1,'(1+4)/2=2.5.'),
qa('linear','How does increasing the gradient descent step size affect training?',['It can overshoot','It always speeds convergence','It changes the target labels'],0,'A step can cross the minimum or cause divergence.'),
qa('logistic','What is sigmoid(0)?',['0','0.5','1'],1,'1/(1+exp(0))=1/2.'),
qa('logistic','At score 0.7, what happens when the threshold rises from 0.5 to 0.8?',['Class switches from 1 to 0','Class switches from 0 to 1','Probability becomes 0.8'],0,'The fitted probability stays 0.7, but the decision rule changes.'),
qa('svm','What does a larger C penalize more heavily?',['Hinge-loss violations','Plot resolution','Time between readings'],0,'C multiplies the sum of hinge losses.'),
qa('svm','In an RBF kernel, what does higher gamma do to similarity away from a point?',['Decreases it faster','Leaves it unchanged','Makes all points identical'],0,'exp(−γd²) decays faster at greater γ.'),
qa('tree','What is Gini impurity in a [50%,50%] node?',['0','0.25','0.5'],2,'1−0.5²−0.5²=0.5.'),
qa('tree','Why limit tree depth?',['To reduce overfitting risk','To make all leaves pure','To set the tariff'],0,'A depth cap constrains model complexity.'),
qa('forest','A forest returns 30, 42 and 48 Wh. What is its mean?',['36','40','120'],1,'(30+42+48)/3=40 Wh.'),
qa('forest','What does bootstrapping sample?',['Training observations with replacement','Only test observations','Exactly one feature forever'],0,'Each tree uses sampled rows, and some rows can appear multiple times.'),
qa('pca','Eigenvalues are 5, 3 and 2. What variance share is retained by PC1?',['0.2','0.3','0.5'],2,'5 divided by the total 10 is 0.5.'),
qa('pca','What can happen if features have very different units and are not scaled?',['Large-variance features can dominate','The covariance must be zero','Eigenvalues all match'],0,'Raw covariance gives the most variable units greater influence.'),
qa('manifold','Which method runs shortest paths over a neighbor graph?',['Isomap','Classical Euclidean MDS','LLE'],0,'Isomap approximates manifold geodesics via graph distances.'),
qa('manifold','What does LLE preserve in its objective?',['Local linear reconstruction weights','Only global energy means','Every raw distance exactly'],0,'It seeks coordinates reconstructed with the same neighborhood weights.'),
qa('kmeans','What is the new centroid for (0,2) and (4,6)?',['(0,2)','(2,4)','(4,6)'],1,'The coordinate-wise mean is (2,4).'),
qa('kmeans','Why compare silhouette along with inertia?',['Inertia is guaranteed to rise with k','Inertia tends to favor higher k','Silhouette measures billing accuracy'],1,'More centroids can improve inertia even when partitions lose practical meaning.'),
qa('face','Two boxes have intersection 20 and union 80. IoU?',['0.25','0.5','4'],0,'IoU is 20/80=0.25.'),
qa('face','Raising a fixed detector confidence threshold usually has what effect?',['More boxes pass','Fewer or the same number of boxes pass','Identity becomes known'],1,'A stricter cutoff rejects more low-scoring candidate detections.'),
qa('validation','If recall is high and precision low, which error likely contributes?',['Many false positives relative to true positives','Only false negatives','Regression residuals'],0,'Precision is TP/(TP+FP), so false positives reduce it.'),
qa('linear','A 750 W appliance runs for four hours at PKR 45/kWh. What is the estimated cost?',['PKR 33.75','PKR 135','PKR 135,000'],1,'0.75 kW × 4 h = 3 kWh. 3 × 45 = 135.')
];
